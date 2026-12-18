// repositories/RoomRepository.js
const { pool } = require("../config/dbConfig");

class RoomRepository {
  // { "Airport Flat, Mai Khao": "2622", ... } для одной группы
  static async getListingMap(groupId) {
    const { rows } = await pool.query(
      `SELECT listing_name, room_number
       FROM core.room_listing
       WHERE group_id = $1`,
      [groupId]
    );
    return Object.fromEntries(rows.map(r => [r.listing_name.trim(), r.room_number]));
  }
}

module.exports = RoomRepository;