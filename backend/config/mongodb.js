const mongoose = require('mongoose');
require('dotenv').config();

// Cadena de conexión a MongoDB Atlas
const MONGODB_URI = process.env.DB_MONGODB;

let connection = null;
let isConnected = false;

async function connectMongoDB() {
  if (isConnected && connection) {
    console.log('📦 Reutilizando conexión existente a MongoDB');
    return connection;
  }

  try {
    console.log('🔌 Conectando a MongoDB Atlas...');
    
    connection = await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    isConnected = true;
    
    console.log('✅ MongoDB Atlas (Colombia/São Paulo) - CONECTADA ✅');
    console.log('   📍 Ubicación: São Paulo, Brasil');
    console.log('   🚁 Almacena: Drones con ID IMPAR (1,3,5,7...)\n');
    
    return connection;
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    isConnected = false;
    throw error;
  }
}

function getMongoDBStatus() {
  return {
    connected: isConnected,
    connection: connection,
    uri: MONGODB_URI ? 'Configurada' : 'No configurada'
  };
}

module.exports = { 
  connectMongoDB, 
  getMongoDBStatus,
  mongoose 
};