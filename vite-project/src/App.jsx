import { useState, createContext, useContext, useEffect } from "react";

/* =========================
 CONFIG
========================= */
const TOTAL_SEATS = 50;
const FIXED_SEATS = 40;
const EPOCH = new Date("2024-01-01");
const HOLIDAYS = ["2026-03-25", "2026-04-14"];

/* =========================
 HELPERS
========================= */
function getWeekRotation(date = new Date()) {
  const diff = Math.floor((date - EPOCH) / (7 * 24 * 60 * 60 * 1000));
  return diff % 2 === 0 ? 1 : 2;
}

function isWorkingDay(batch, date = new Date()) {
  const week = getWeekRotation(date);
  const dow = date.getDay(); // 0 (Sun) to 6 (Sat)
  const isB1W1 = dow >= 1 && dow <= 3;
  const isB1W2 = dow >= 4 && dow <= 5;

  if (batch === 1) return week === 1 ? isB1W1 : isB1W2;
  return week === 1 ? isB1W2 : isB1W1;
}

/* =========================
 CONTEXT
========================= */
const AppCtx = createContext();

function AppProvider({ children }) {
  const [seats, setSeats] = useState(
    Array.from({ length: TOTAL_SEATS }, (_, i) => ({
      id: `seat${i + 1}`,
      seatNumber: i + 1,
      type: i < FIXED_SEATS ? "fixed" : "floater",
      status: "available",
      assignedTo: null,
    }))
  );

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [toast, setToast] = useState("");

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isAfter3PM = currentTime.getHours() >= 15;
  const isHoliday = HOLIDAYS.includes(selectedDate);
  const workingDay = isWorkingDay(1, new Date(selectedDate));

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  function bookSeat(seat) {
    if (isHoliday) return notify("🚫 Office is closed today!");
    if (seat.type === "fixed") return notify("🔒 This seat is permanently assigned.");
    
    // Logic: If it's NOT your working day, you MUST wait until 3 PM
    if (!workingDay && !isAfter3PM) {
      return notify("⏰ Floater booking opens at 3:00 PM for off-batch staff.");
    }

    setSeats((prev) =>
      prev.map((s) =>
        s.id === seat.id ? { ...s, status: "booked", assignedTo: "emp1" } : s
      )
    );
    notify("✅ Seat secured successfully!");
  }

  return (
    <AppCtx.Provider
      value={{
        seats,
        selectedDate,
        setSelectedDate,
        currentTime,
        isAfter3PM,
        isHoliday,
        workingDay,
        bookSeat,
        toast,
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}

const useApp = () => useContext(AppCtx);

/* =========================
 UI COMPONENTS
========================= */

function SeatTile({ seat }) {
  const { bookSeat } = useApp();
  const isBooked = seat.status === "booked";
  
  const getBg = () => {
    if (isBooked) return "#f1f5f9"; // Muted gray
    return seat.type === "fixed" ? "#6366f1" : "#f59e0b";
  };

  return (
    <div
      onClick={() => !isBooked && bookSeat(seat)}
      style={{
        width: 50,
        height: 50,
        borderRadius: 12,
        background: getBg(),
        color: isBooked ? "#94a3b8" : "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: isBooked ? "not-allowed" : "pointer",
        fontWeight: "bold",
        fontSize: "0.9rem",
        transition: "transform 0.2s",
        border: isBooked ? "1px solid #e2e8f0" : "none",
        boxShadow: isBooked ? "none" : "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
      }}
    >
      {seat.seatNumber}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}

function Dashboard() {
  const {
    seats,
    selectedDate,
    setSelectedDate,
    currentTime,
    isAfter3PM,
    workingDay,
    isHoliday,
    toast
  } = useApp();

  // Calculate countdown to 3 PM
  const getCountdown = () => {
    if (isAfter3PM) return "Booking Live! ✅";
    const target = new Date();
    target.setHours(15, 0, 0);
    const diff = target - currentTime;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <div style={{
      padding: "20px",
      maxWidth: "900px",
      margin: "0 auto",
      fontFamily: "'Inter', system-ui, sans-serif",
      color: "#1e293b",
      backgroundColor: "#f8fafc",
      minHeight: "100vh"
    }}>
      
      {/* HEADER SECTION */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', margin: 0 ,}}>🏢 Seat Booking System</h1>
          <p style={{ color: '#64748b', margin: '4px 0 0 0' }}>Batch 1 • Week {getWeekRotation()}</p>
        </div>
        <input 
          type="date" 
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
        />
      </header>

      {/* STATUS CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 20, marginBottom: 30 }}>
        
        {/* Time Card */}
        <div style={{ background: 'white', padding: 20, borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Current Time</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, margin: '8px 0' }}>
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div style={{ 
            padding: '6px 12px', 
            borderRadius: '20px', 
            fontSize: '0.85rem',
            background: isAfter3PM ? '#dcfce7' : '#fee2e2',
            color: isAfter3PM ? '#166534' : '#991b1b',
            display: 'inline-block'
          }}>
            {isAfter3PM ? "Booking Open" : `Window opens in: ${getCountdown()}`}
          </div>
        </div>

        {/* Attendance Card */}
        <div style={{ background: 'white', padding: 20, borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Your Schedule</span>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, margin: '12px 0' }}>
            {isHoliday ? "🛋️ Public Holiday" : workingDay ? "📍 Office Day" : "🏠 Remote Day"}
          </div>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            {!workingDay ? "Floater seats unlock at 3:00 PM today." : "You can book your primary seat now."}
          </p>
        </div>
      </div>

      {/* SEAT MAP */}
      <div style={{ background: 'white', padding: 24, borderRadius: 20, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
        
        <section style={{ marginBottom: 32 }}>
          <h3 style={{ fontSize: '1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 12, height: 12, background: '#6366f1', borderRadius: 3 }}></span>
            Fixed Seating (Priority)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(50px, 1fr))', gap: 10 }}>
            {seats.filter(s => s.type === "fixed").map(s => <SeatTile key={s.id} seat={s} />)}
          </div>
        </section>

        <section>
          <h3 style={{ fontSize: '1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 12, height: 12, background: '#f59e0b', borderRadius: 3 }}></span>
            Floater Area 
            {!isAfter3PM && !workingDay && <span style={{ fontSize: '0.7rem', color: '#ef4444', background: '#fee2e2', padding: '2px 8px', borderRadius: 4, marginLeft: 8 }}>LOCKED UNTIL 3PM</span>}
          </h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(50px, 1fr))', 
            gap: 10,
            opacity: (!workingDay && !isAfter3PM) ? 0.5 : 1
          }}>
            {seats.filter(s => s.type === "floater").map(s => <SeatTile key={s.id} seat={s} />)}
          </div>
        </section>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div style={{
          position: "fixed",
          bottom: 24,
          left: "50%",
          transform: "translateX(-50%)",
          background: "#1e293b",
          color: "white",
          padding: "12px 24px",
          borderRadius: "12px",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2)",
          zIndex: 1000,
          animation: "slideUp 0.3s ease-out"
        }}>
          {toast}
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translate(-50%, 20px); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}