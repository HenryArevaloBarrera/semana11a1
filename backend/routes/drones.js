const express = require('express');
const router = express.Router();
const { getDroneFlightModel } = require('../models/DroneFlight');
const { getShardByDroneId, measureLatency } = require('../config/databases');

// Registrar vuelo
router.post('/track', async (req, res) => {
  try {
    const { drone_id, drone_name, telemetry_key, current_lat, current_lng, battery_level, status } = req.body;
    
    if (!drone_id || !drone_name || !telemetry_key) {
      return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }
    
    const shardInfo = getShardByDroneId(drone_id);
    const startTime = Date.now();
    
    const DroneFlight = getDroneFlightModel(shardInfo.shard);
    const newFlight = await DroneFlight.create({
      drone_id: parseInt(drone_id),
      drone_name,
      telemetry_key,
      current_lat: parseFloat(current_lat),
      current_lng: parseFloat(current_lng),
      battery_level: parseInt(battery_level),
      status: status || 'flying'
    });
    
    const latency = Date.now() - startTime;
    
    res.json({
      success: true,
      message: `✅ Vuelo registrado en ${shardInfo.drone_zone}`,
      sharding_horizontal: {
        drone_id: parseInt(drone_id),
        zona: shardInfo.drone_zone,
        region: shardInfo.region,
        datacenter: shardInfo.datacenter,
        flag: shardInfo.flag,
        latencia_ms: latency,
        regla: drone_id % 2 === 0 ? "PAR → Europa" : "IMPAR → Sudamérica",
        tipo_base: "PostgreSQL"
      },
      sharding_vertical: {
        explicacion: "Los datos están en una sola tabla, pero la API separa campos públicos de privados",
        campos_publicos: ["drone_name", "current_lat", "current_lng", "battery_level", "status"],
        campos_privados: ["telemetry_key"],
        seguridad: "telemetry_key solo se devuelve en consultas autorizadas"
      },
      drone: {
        flight_id: newFlight.flight_id,
        drone_id: newFlight.drone_id,
        drone_name: newFlight.drone_name,
        current_lat: newFlight.current_lat,
        current_lng: newFlight.current_lng,
        battery_level: newFlight.battery_level,
        status: newFlight.status,
        last_update: newFlight.last_update
      }
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Consultar drone
router.get('/fleet/:droneId', async (req, res) => {
  try {
    const droneId = parseInt(req.params.droneId);
    const includeTelemetry = req.query.include_telemetry === 'true';
    const shardInfo = getShardByDroneId(droneId);
    
    const startQuery = Date.now();
    const DroneFlight = getDroneFlightModel(shardInfo.shard);
    const results = await DroneFlight.findAll({
      where: { drone_id: droneId },
      order: [['last_update', 'DESC']],
      limit: 10
    });
    const queryTime = Date.now() - startQuery;
    
    const flights = results.map(f => ({
      flight_id: f.flight_id,
      drone_id: f.drone_id,
      drone_name: f.drone_name,
      ...(includeTelemetry && { telemetry_key: f.telemetry_key }),
      current_lat: parseFloat(f.current_lat),
      current_lng: parseFloat(f.current_lng),
      battery_level: parseInt(f.battery_level),
      status: f.status,
      last_update: f.last_update,
      ubicacion: `${parseFloat(f.current_lat).toFixed(4)}, ${parseFloat(f.current_lng).toFixed(4)}`,
      bateria: `${f.battery_level}%`
    }));
    
    res.json({
      sharding_horizontal_demo: {
        drone_id: droneId,
        zona: shardInfo.drone_zone,
        region: shardInfo.region,
        datacenter: shardInfo.datacenter,
        flag: shardInfo.flag,
        tiempo_consulta_ms: queryTime,
        eficiencia: `✅ Solo se consultó ${droneId % 2 === 0 ? 'Europa (Frankfurt)' : 'Sudamérica (São Paulo)'}`
      },
      sharding_vertical_demo: {
        explicacion: includeTelemetry 
          ? "⚠️ CONSULTA AUTORIZADA - Incluye telemetry_key"
          : "✅ CONSULTA PÚBLICA - Excluye telemetry_key",
        telemetry_incluida: includeTelemetry
      },
      total_vuelos: flights.length,
      vuelos: flights
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;