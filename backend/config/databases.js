const { Sequelize } = require('sequelize');
require('dotenv').config();

// Shard 0: Europa (Frankfurt) - IDs PARES
const shardEuropa = new Sequelize(process.env.DB_EUROPA, {
  dialect: 'postgres',
  logging: (msg) => console.log(`🌍 [EUROPA-Frankfurt] ${msg.substring(0, 80)}...`),
  pool: { max: 5, min: 0, idle: 10000 },
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } }
});

// Shard 1: Sudamérica (São Paulo) - IDs IMPARES
const shardSudamerica = new Sequelize(process.env.DB_SUDAMERICA, {
  dialect: 'postgres',
  logging: (msg) => console.log(`🇧🇷 [SUDAMÉRICA-SãoPaulo] ${msg.substring(0, 80)}...`),
  pool: { max: 5, min: 0, idle: 10000 },
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } }
});

// Determinar región según drone_id (Horizontal Sharding)
function getShardByDroneId(droneId) {
  if (droneId % 2 === 0) {
    return {
      type: 'postgres',
      shard: shardEuropa,
      region: 'EUROPA',
      datacenter: 'Neon.tech - Frankfurt, Alemania',
      flag: '🇪🇺',
      drone_zone: 'European Fleet',
      db_name: 'PostgreSQL (Europa)'
    };
  } else {
    return {
      type: 'postgres',
      shard: shardSudamerica,
      region: 'SUDAMÉRICA',
      datacenter: 'Neon.tech - São Paulo, Brasil',
      flag: '🇧🇷',
      drone_zone: 'South American Fleet',
      db_name: 'PostgreSQL (Sudamérica)'
    };
  }
}

async function measureLatency(shardInfo) {
  const start = Date.now();
  try {
    await shardInfo.shard.authenticate();
    return Date.now() - start;
  } catch (error) {
    console.error('Error midiendo latencia:', error.message);
    return null;
  }
}

async function testConnections() {
  console.log('\n🔍 Probando conexiones a bases de datos...\n');
  
  try {
    await shardEuropa.authenticate();
    console.log('✅ Neon.tech (EUROPA) - CONECTADA ✅');
    console.log('   📍 Ubicación: Frankfurt, Alemania');
    console.log('   🚁 Almacena: Drones con ID PAR (2,4,6,8...)\n');
  } catch (error) {
    console.error('❌ Neon.tech (EUROPA) - ERROR:', error.message);
  }
  
  try {
    await shardSudamerica.authenticate();
    console.log('✅ Neon.tech (SUDAMÉRICA) - CONECTADA ✅');
    console.log('   📍 Ubicación: São Paulo, Brasil');
    console.log('   🚁 Almacena: Drones con ID IMPAR (1,3,5,7...)\n');
  } catch (error) {
    console.error('❌ Neon.tech (SUDAMÉRICA) - ERROR:', error.message);
  }
}

module.exports = { 
  shardEuropa, 
  shardSudamerica,
  getShardByDroneId, 
  measureLatency,
  testConnections 
};