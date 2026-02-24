import { useEffect, useState } from "react";
import OfficeSeatGrid from "../components/OfficeSeatGrid";

export default function Dashboard(){

  const [seats,setSeats] = useState([]);

  useEffect(()=>{
    fetch("http://localhost:5000/api/seats")
    .then(res=>res.json())
    .then(data=>setSeats(data));
  },[]);

  const handleSeatClick = async(seat)=>{

    if(seat.allocatedTo){
      alert("Seat already booked");
      return;
    }

    const date = prompt("Enter booking date (YYYY-MM-DD)");

    await fetch("http://localhost:5000/api/book",{
      method:"POST",
      headers:{
        "Content-Type":"application/json"
      },
      body:JSON.stringify({
        seatNumber:seat.seatNumber,
        bookingDate:date
      })
    });

    window.location.reload();
  };

  return(
    <div>
      <h2 style={{textAlign:"center"}}>
        🏢 Office Desk Booking Dashboard
      </h2>

      <OfficeSeatGrid
        seats={seats}
        onSeatClick={handleSeatClick}
      />
    </div>
  );
}   