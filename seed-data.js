const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

// Configuración de las bases de datos
const dbEuropa = new Sequelize(process.env.DB_EUROPA, {
  dialect: 'postgres',
  logging: false, // No mostrar logs para que sea más rápido
  pool: { max: 10, min: 0, idle: 10000 },
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } }
});

const dbSudamerica = new Sequelize(process.env.DB_SUDAMERICA, {
  dialect: 'postgres',
  logging: false,
  pool: { max: 10, min: 0, idle: 10000 },
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } }
});

// Modelo de DroneFlight
const DroneFlightEuropa = dbEuropa.define('DroneFlight', {
  flight_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  drone_id: { type: DataTypes.BIGINT, allowNull: false },
  drone_name: { type: DataTypes.STRING(50), allowNull: false },
  telemetry_key: { type: DataTypes.STRING(100), allowNull: false },
  current_lat: { type: DataTypes.DECIMAL(10, 6), allowNull: false },
  current_lng: { type: DataTypes.DECIMAL(10, 6), allowNull: false },
  battery_level: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING(20), defaultValue: 'flying' },
  last_update: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'drone_flights', timestamps: false });

const DroneFlightSudamerica = dbSudamerica.define('DroneFlight', {
  flight_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  drone_id: { type: DataTypes.BIGINT, allowNull: false },
  drone_name: { type: DataTypes.STRING(50), allowNull: false },
  telemetry_key: { type: DataTypes.STRING(100), allowNull: false },
  current_lat: { type: DataTypes.DECIMAL(10, 6), allowNull: false },
  current_lng: { type: DataTypes.DECIMAL(10, 6), allowNull: false },
  battery_level: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING(20), defaultValue: 'flying' },
  last_update: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'drone_flights', timestamps: false });

// Lista de ciudades reales
const ciudadesEuropa = [
  { nombre: 'Madrid', lat: 40.4168, lng: -3.7038, pais: 'España' },
  { nombre: 'Paris', lat: 48.8566, lng: 2.3522, pais: 'Francia' },
  { nombre: 'Berlin', lat: 52.5200, lng: 13.4050, pais: 'Alemania' },
  { nombre: 'Rome', lat: 41.9028, lng: 12.4964, pais: 'Italia' },
  { nombre: 'London', lat: 51.5074, lng: -0.1278, pais: 'Reino Unido' },
  { nombre: 'Amsterdam', lat: 52.3676, lng: 4.9041, pais: 'Países Bajos' },
  { nombre: 'Vienna', lat: 48.2082, lng: 16.3738, pais: 'Austria' },
  { nombre: 'Brussels', lat: 50.8503, lng: 4.3517, pais: 'Bélgica' },
  { nombre: 'Prague', lat: 50.0755, lng: 14.4378, pais: 'República Checa' },
  { nombre: 'Lisbon', lat: 38.7223, lng: -9.1393, pais: 'Portugal' }
];

const ciudadesSudamerica = [
  { nombre: 'Bogotá', lat: 4.7110, lng: -74.0721, pais: 'Colombia' },
  { nombre: 'Medellín', lat: 6.2442, lng: -75.5812, pais: 'Colombia' },
  { nombre: 'Cali', lat: 3.4516, lng: -76.5320, pais: 'Colombia' },
  { nombre: 'São Paulo', lat: -23.5505, lng: -46.6333, pais: 'Brasil' },
  { nombre: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729, pais: 'Brasil' },
  { nombre: 'Buenos Aires', lat: -34.6037, lng: -58.3816, pais: 'Argentina' },
  { nombre: 'Santiago', lat: -33.4489, lng: -70.6693, pais: 'Chile' },
  { nombre: 'Lima', lat: -12.0464, lng: -77.0428, pais: 'Perú' },
  { nombre: 'Quito', lat: -0.1807, lng: -78.4678, pais: 'Ecuador' },
  { nombre: 'Montevideo', lat: -34.9011, lng: -56.1645, pais: 'Uruguay' }
];

const estados = ['flying', 'delivering', 'returning', 'idle', 'maintenance'];
const nombresBase = ['Eagle', 'Hawk', 'Falcon', 'Phoenix', 'Thunder', 'Lightning', 'Storm', 'Shadow', 'Night', 'Star'];

// Generar nombre de drone único
function generarNombreDrone(region, prefijo, ciudad, index) {
  const nombres = nombresBase;
  const nombreBase = nombres[index % nombres.length];
  return `${region}-${nombreBase}-${ciudad}-${String(index).padStart(3, '0')}`;
}

// Generar clave de telemetría única
function generarTelemetryKey(region, droneId) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let random = '';
  for (let i = 0; i < 12; i++) {
    random += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `tele_${region}_${droneId}_${random}`;
}

// Generar datos para una región
function generarDatosParaRegion(region, esPar, cantidad) {
  const datos = [];
  const ciudades = region === 'Europa' ? ciudadesEuropa : ciudadesSudamerica;
  
  for (let i = 0; i < cantidad; i++) {
    // Generar drone_id según la región
    let droneId = esPar ? i * 2 + 2 : i * 2 + 1;
    
    const ciudad = ciudades[i % ciudades.length];
    const status = estados[Math.floor(Math.random() * estados.length)];
    const battery = Math.floor(Math.random() * 100);
    const nombre = generarNombreDrone(region, region.substring(0, 3), ciudad.nombre, i);
    const telemetryKey = generarTelemetryKey(region.substring(0, 2).toUpperCase(), droneId);
    
    // Variar ligeramente la ubicación dentro de la ciudad
    const latOffset = (Math.random() - 0.5) * 0.1;
    const lngOffset = (Math.random() - 0.5) * 0.1;
    
    datos.push({
      drone_id: droneId,
      drone_name: nombre,
      telemetry_key: telemetryKey,
      current_lat: ciudad.lat + latOffset,
      current_lng: ciudad.lng + lngOffset,
      battery_level: battery,
      status: status,
      last_update: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // fechas aleatorias
    });
  }
  
  return datos;
}

// Insertar datos en bloque
async function insertarEnBloques(model, datos, batchSize = 500) {
  let insertados = 0;
  const total = datos.length;
  
  for (let i = 0; i < total; i += batchSize) {
    const batch = datos.slice(i, i + batchSize);
    await model.bulkCreate(batch);
    insertados += batch.length;
    console.log(`   📦 Progreso: ${insertados}/${total} registros (${Math.round(insertados/total*100)}%)`);
  }
  console.log(`   ✅ Completado: ${insertados} registros insertados`);
}

// Función principal
async function main() {
  console.log('\n🚁 GENERADOR DE DATOS PARA DRONE FLEET\n');
  console.log('=' .repeat(50));
  
  const CANTIDAD = 2500;
  
  try {
    // 1. Conectar a bases de datos
    console.log('\n🔌 Conectando a bases de datos...');
    await dbEuropa.authenticate();
    console.log('✅ Conexión a Europa (Frankfurt) establecida');
    await dbSudamerica.authenticate();
    console.log('✅ Conexión a Sudamérica (São Paulo) establecida');
    
    // 2. Sincronizar modelos (crear tablas si no existen)
    console.log('\n📋 Creando tablas si no existen...');
    await DroneFlightEuropa.sync();
    await DroneFlightSudamerica.sync();
    console.log('✅ Tablas listas');
    
    // 3. Generar datos para EUROPA (IDs PARES 2,4,6..., hasta 5000)
    console.log(`\n🌍 Generando ${CANTIDAD} registros para EUROPA (IDs PARES)...`);
    const datosEuropa = generarDatosParaRegion('Europa', true, CANTIDAD);
    console.log(`   ✅ ${datosEuropa.length} registros generados`);
    console.log(`   📊 Rango de drone_id: ${datosEuropa[0].drone_id} - ${datosEuropa[datosEuropa.length-1].drone_id}`);
    
    // 4. Generar datos para SUDAMÉRICA (IDs IMPARES 1,3,5..., hasta 4999)
    console.log(`\n🇧🇷 Generando ${CANTIDAD} registros para SUDAMÉRICA (IDs IMPARES)...`);
    const datosSudamerica = generarDatosParaRegion('Sudamérica', false, CANTIDAD);
    console.log(`   ✅ ${datosSudamerica.length} registros generados`);
    console.log(`   📊 Rango de drone_id: ${datosSudamerica[0].drone_id} - ${datosSudamerica[datosSudamerica.length-1].drone_id}`);
    
    // 5. Insertar en Europa
    console.log(`\n💾 Insertando ${CANTIDAD} registros en EUROPA (Neon.tech - Frankfurt)...`);
    await insertarEnBloques(DroneFlightEuropa, datosEuropa, 500);
    
    // 6. Insertar en Sudamérica
    console.log(`\n💾 Insertando ${CANTIDAD} registros en SUDAMÉRICA (Neon.tech - São Paulo)...`);
    await insertarEnBloques(DroneFlightSudamerica, datosSudamerica, 500);
    
    // 7. Verificar
    console.log('\n📊 VERIFICANDO DATOS INSERTADOS...');
    const countEuropa = await DroneFlightEuropa.count();
    const countSudamerica = await DroneFlightSudamerica.count();
    
    console.log('\n=' .repeat(50));
    console.log('🎉 CARGA COMPLETADA EXITOSAMENTE 🎉');
    console.log('=' .repeat(50));
    console.log(`\n📈 Resumen final:`);
    console.log(`   🇪🇺 Europa (Frankfurt): ${countEuropa} registros`);
    console.log(`   🇧🇷 Sudamérica (São Paulo): ${countSudamerica} registros`);
    console.log(`   📊 Total: ${countEuropa + countSudamerica} registros`);
    
    // Mostrar algunos ejemplos
    console.log('\n📝 Ejemplos de datos insertados en EUROPA:');
    const ejemplosEuropa = await DroneFlightEuropa.findAll({ limit: 3 });
    ejemplosEuropa.forEach(e => {
      console.log(`   Drone ${e.drone_id}: ${e.drone_name} - ${e.status} - ${e.battery_level}%`);
    });
    
    console.log('\n📝 Ejemplos de datos insertados en SUDAMÉRICA:');
    const ejemplosSudamerica = await DroneFlightSudamerica.findAll({ limit: 3 });
    ejemplosSudamerica.forEach(e => {
      console.log(`   Drone ${e.drone_id}: ${e.drone_name} - ${e.status} - ${e.battery_level}%`);
    });
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error(error);
  } finally {
    await dbEuropa.close();
    await dbSudamerica.close();
    console.log('\n🔌 Conexiones cerradas');
  }
}

// Ejecutar script
main();