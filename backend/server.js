const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnections } = require('./config/databases');
const droneRoutes = require('./routes/drones');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Probar conexiones al iniciar
testConnections();

// Rutas API
app.use('/api/drones', droneRoutes);

// Health check
app.get('/api/health', async (req, res) => {
  const { shardEuropa, shardSudamerica } = require('./config/databases');
  
  const status = {
    status: 'OK',
    sistema: '🚁 Drone Fleet Monitor',
    sharding_rules: {
      horizontal: 'drone_id PAR → Europa (Neon.tech/Frankfurt) | IMPAR → Sudamérica (Neon.tech/São Paulo)',
      vertical: 'Misma API, telemetry_key privado'
    },
    bases_datos: []
  };
  
  try {
    await shardEuropa.authenticate();
    status.bases_datos.push({ 
      nombre: 'PostgreSQL (Neon.tech)', 
      region: '🇪🇺 Europa (Frankfurt)', 
      estado: 'online',
      drones: 'IDs PARES'
    });
  } catch (error) {
    status.bases_datos.push({ 
      nombre: 'PostgreSQL (Neon.tech)', 
      region: '🇪🇺 Europa', 
      estado: 'offline',
      error: error.message 
    });
    status.status = 'DEGRADED';
  }
  
  try {
    await shardSudamerica.authenticate();
    status.bases_datos.push({ 
      nombre: 'PostgreSQL (Neon.tech)', 
      region: '🇧🇷 Sudamérica (São Paulo)', 
      estado: 'online',
      drones: 'IDs IMPARES'
    });
  } catch (error) {
    status.bases_datos.push({ 
      nombre: 'PostgreSQL (Neon.tech)', 
      region: '🇧🇷 Sudamérica', 
      estado: 'offline',
      error: error.message 
    });
    status.status = 'DEGRADED';
  }
  
  res.json(status);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚁 DRONE FLEET MONITOR - SHARDING REAL`);
  console.log(`📡 Servidor: http://localhost:${PORT}`);
  console.log(`\n📊 ESTRATEGIA DE SHARDING:`);
  console.log(`   🔄 Horizontal: drone_id PAR → Europa (Frankfurt) | IMPAR → Sudamérica (São Paulo)`);
  console.log(`   📁 Vertical: Misma API, telemetry_key solo en consultas autorizadas`);
  console.log(`\n🌍 Ver estado: http://localhost:${PORT}/api/health\n`);
});

// Agregar este endpoint antes del app.listen()
app.get('/api/stats', async (req, res) => {
  const { shardEuropa, shardSudamerica } = require('./config/databases');
  
  try {
    // Contar registros en Europa
    const [resultEuropa] = await shardEuropa.query(
      'SELECT COUNT(*) as count FROM drone_flights',
      { type: shardEuropa.QueryTypes.SELECT }
    );
    
    // Contar registros en Sudamérica
    const [resultSudamerica] = await shardSudamerica.query(
      'SELECT COUNT(*) as count FROM drone_flights',
      { type: shardSudamerica.QueryTypes.SELECT }
    );
    
    res.json({
      success: true,
      europa: {
        count: parseInt(resultEuropa.count),
        region: 'Europa',
        flag: '🇪🇺',
        datacenter: 'Neon.tech - Frankfurt'
      },
      sudamerica: {
        count: parseInt(resultSudamerica.count),
        region: 'Sudamérica',
        flag: '🇧🇷',
        datacenter: 'Neon.tech - São Paulo'
      },
      total: parseInt(resultEuropa.count) + parseInt(resultSudamerica.count),
      last_update: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: error.message });
  }
});