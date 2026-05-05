const mongoose = require('mongoose');

const droneFlightSchema = new mongoose.Schema({
  drone_id: { type: Number, required: true, index: true },
  drone_name: { type: String, required: true },
  telemetry_key: { type: String, required: true },
  current_lat: { type: Number, required: true },
  current_lng: { type: Number, required: true },
  battery_level: { type: Number, required: true, min: 0, max: 100 },
  status: { 
    type: String, 
    default: 'flying',
    enum: ['flying', 'delivering', 'returning', 'idle', 'maintenance', 'emergency']
  },
  last_update: { type: Date, default: Date.now }
});

// Índice para búsquedas rápidas
droneFlightSchema.index({ drone_id: 1, last_update: -1 });

// Crear el modelo (solo si no existe ya)
const DroneFlight = mongoose.models.DroneFlight || mongoose.model('DroneFlight', droneFlightSchema);

module.exports = DroneFlight;