const { getShardByDroneId, measureLatency } = require('../config/databases');

async function shardingMiddleware(req, res, next) {
  const droneId = parseInt(req.body.drone_id) || parseInt(req.params.droneId) || parseInt(req.query.droneId);
  
  if (droneId) {
    const { shard, region, datacenter, flag, latency_ms, drone_zone } = getShardByDroneId(droneId);
    req.droneShard = shard;
    req.droneRegion = region;
    req.droneZone = drone_zone;
    
    // Medir latencia real
    const realLatency = await measureLatency(shard);
    
    console.log(`\n🔀 ===== SHARDING HORIZONTAL ACTIVADO =====`);
    console.log(`🚁 Drone ID: ${droneId}`);
    console.log(`📍 Zona asignada: ${drone_zone} ${flag}`);
    console.log(`🗄️  Base de datos: ${datacenter}`);
    console.log(`⏱️  Latencia real: ${realLatency}ms`);
    console.log(`📊 Regla: ${droneId % 2 === 0 ? 'PAR → Europa (Neon.tech)' : 'IMPAR → Colombia (Supabase)'}`);
    console.log(`========================================\n`);
    
    res.locals.shardingInfo = {
      drone_id: droneId,
      zona: drone_zone,
      region: region,
      datacenter: datacenter,
      flag: flag,
      latencia_ms: realLatency,
      regla: droneId % 2 === 0 ? 'PAR → Europa' : 'IMPAR → Colombia'
    };
  }
  
  next();
}

function getShardByDroneIdMiddleware(droneId) {
  return getShardByDroneId(droneId).shard;
}

module.exports = { shardingMiddleware, getShardByDroneIdMiddleware };