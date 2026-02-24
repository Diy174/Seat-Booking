// services/seatService.js
import api from "./api";

export const getSeats = (date) =>
  api.get(`/seats/${date}`);

export const bookSeat = (data) =>
  api.post("/book", data);