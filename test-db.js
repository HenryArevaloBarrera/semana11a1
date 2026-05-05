const { MongoClient } = require('mongodb');

// FORMATO ESTÁNDAR - No usa SRV, evita el problema de DNS
const uri = "mongodb://henryarevalo_db_user:xlTGfCXrGlZV8X3e@semana10.lffkw2m.mongodb.net:27017/drone_fleet?ssl=true&authSource=admin&retryWrites=true&w=majority";

async function test() {
  console.log('🔌 Probando conexión con FORMATO ESTÁNDAR...');
  console.log('   Usuario: henryarevalo_db_user');
  console.log('   Método: Conexión directa (sin SRV)');
  
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ ✅ ✅ CONEXIÓN EXITOSA! ✅ ✅ ✅');
    console.log('   La contraseña es CORRECTA');
    console.log('   El formato estándar funciona!');
    
    // Probar operación
    const db = client.db('drone_fleet');
    const collections = await db.listCollections().toArray();
    console.log('📚 Colecciones encontradas:', collections.length);
    
    await client.close();
    console.log('\n🎉 Usaremos este formato en el proyecto!');
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('   El puerto 27017 está bloqueado');
      console.error('   Prueba con el puerto 27018 o el cluster completo');
    } else if (error.message.includes('Authentication failed')) {
      console.error('   Contraseña incorrecta');
    }
  }
}

// Instalar mongodb si no está
async function run() {
  try {
    require.resolve('mongodb');
  } catch (e) {
    console.log('📦 Instalando mongodb...');
    const { execSync } = require('child_process');
    execSync('npm install mongodb', { stdio: 'inherit' });
  }
  await test();
}

run();