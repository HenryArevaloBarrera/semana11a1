const { DataTypes } = require('sequelize');

function getDroneFlightModel(shard) {
  return shard.define('DroneFlight', {
    flight_id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      field: 'flight_id'
    },
    drone_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: 'drone_id'
    },
    drone_name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'drone_name'
    },
    telemetry_key: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'telemetry_key'
    },
    current_lat: {
      type: DataTypes.DECIMAL(10, 6),
      allowNull: false,
      field: 'current_lat'
    },
    current_lng: {
      type: DataTypes.DECIMAL(10, 6),
      allowNull: false,
      field: 'current_lng'
    },
    battery_level: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'battery_level'
    },
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'flying',
      field: 'status'
    },
    last_update: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'last_update'
    }
  }, {
    tableName: 'drone_flights',
    timestamps: false
  });
}

module.exports = { getDroneFlightModel };