import React, { useState, useMemo } from 'react';

// Mock Initial Data
const INITIAL_BATCHES = {
  'batch-a': { id: 'batch-a', name: 'Data Science - Batch A' },
  'batch-b': { id: 'batch-b', name: 'Full Stack - Batch B' },
};

const INITIAL_STUDENTS = [
  { id: 'STU-001', name: 'Alex Morgan', batchId: 'batch-a', totalClasses: 20, attendedClasses: 19 },
  { id: 'STU-002', name: 'Blake Ross', batchId: 'batch-a', totalClasses: 20, attendedClasses: 12 },
  { id: 'STU-003', name: 'Charlie Doe', batchId: 'batch-a', totalClasses: 20, attendedClasses: 17 },
  { id: 'STU-004', name: 'Dana Smith', batchId: 'batch-b', totalClasses: 15, attendedClasses: 15 },
  { id: 'STU-005', name: 'Evan Wright', batchId: 'batch-b', totalClasses: 15, attendedClasses: 11 },
];

// Initial state for daily records: { [date_batchId_studentId]: 'Present' | 'Absent' }
const INITIAL_ATTENDANCE_RECORDS = {
  '2026-06-26_batch-a_STU-001': 'Present',
  '2026-06-26_batch-a_STU-002': 'Absent',
};

export default function App() {
  const [selectedBatch, setSelectedBatch] = useState('batch-a');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState(INITIAL_ATTENDANCE_RECORDS);

  // Filter students belonging to the active batch
  const filteredStudents = useMemo(() => {
    return INITIAL_STUDENTS.filter(student => student.batchId === selectedBatch);
  }, [selectedBatch]);

  // Handle marking individual attendance
  const handleMarkAttendance = (studentId, status) => {
    const key = `${selectedDate}_${selectedBatch}_${studentId}`;
    setAttendance(prev => ({
      ...prev,
      [key]: status
    }));
  };

  // Bulk action: Mark everyone in the current filtered view as Present
  const handleMarkAllPresent = () => {
    const updatedRecords = { ...attendance };
    filteredStudents.forEach(student => {
      const key = `${selectedDate}_${selectedBatch}_${student.id}`;
      updatedRecords[key] = 'Present';
    });
    setAttendance(updatedRecords);
  };

  // Calculate Metrics for Summary Cards
  const metrics = useMemo(() => {
    const total = filteredStudents.length;
    let presentCount = 0;
    let absentCount = 0;
    let unmarkedCount = 0;

    filteredStudents.forEach(student => {
      const key = `${selectedDate}_${selectedBatch}_${student.id}`;
      const status = attendance[key];
      if (status === 'Present') presentCount++;
      else if (status === 'Absent') absentCount++;
      else unmarkedCount++;
    });

    const rate = total > 0 ? Math.round(((presentCount + (total - presentCount - absentCount) * 0) / total) * 100) : 0; 
    // Simplified rate based on marked 'Present' vs total students today
    const attendanceRate = total > 0 ? Math.round((presentCount / total) * 100) : 0;

    return { total, presentCount, absentCount, unmarkedCount, attendanceRate };
  }, [filteredStudents, selectedDate, selectedBatch, attendance]);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Trainer Session Attendance Dashboard</h2>
      </header>

      {/* Filter Controls Bar */}
      <div className="filter-bar">
        <div className="control-group">
          <label htmlFor="batch-select">Select Batch:</label>
          <select 
            id="batch-select" 
            value={selectedBatch} 
            onChange={(e) => setSelectedBatch(e.target.value)}
          >
            {Object.values(INITIAL_BATCHES).map(batch => (
              <option key={batch.id} value={batch.id}>{batch.name}</option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="date-select">Select Date:</label>
          <input 
            type="date" 
            id="date-select" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)} 
          />
        </div>

        <button className="btn-secondary" onClick={handleMarkAllPresent}>
          Mark All Present
        </button>
      </div>

      {/* Summary Analytics Cards */}
      <div className="metrics-grid">
        <div className="card">
          <h3>Total Students</h3>
          <p className="card-value">{metrics.total}</p>
        </div>
        <div className="card present">
          <h3>Present Today</h3>
          <p className="card-value">{metrics.presentCount}</p>
        </div>
        <div className="card absent">
          <h3>Absent Today</h3>
          <p className="card-value">{metrics.absentCount}</p>
        </div>
        <div className="card rate">
          <h3>Attendance Rate</h3>
          <p className="card-value">{metrics.attendanceRate}%</p>
        </div>
      </div>

      {/* Attendance Roster Table */}
      <div className="table-container">
        <table className="attendance-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Status Today</th>
              <th>Quick Actions</th>
              <th>Cumulative Attendance %</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map(student => {
              const recordKey = `${selectedDate}_${selectedBatch}_${student.id}`;
              const currentStatus = attendance[recordKey] || 'Unmarked';
              
              // Calculate overall cumulative percentage including historical mock data
              const cumulativePercent = Math.round((student.attendedClasses / student.totalClasses) * 100);

              return (
                <tr key={student.id}>
                  <td><strong>{student.id}</strong></td>
                  <td>{student.name}</td>
                  <td>
                    <span className={`status-badge ${currentStatus.toLowerCase()}`}>
                      {currentStatus}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className={`btn-action btn-present ${currentStatus === 'Present' ? 'active' : ''}`}
                        onClick={() => handleMarkAttendance(student.id, 'Present')}
                      >
                        Present
                      </button>
                      <button 
                        className={`btn-action btn-absent ${currentStatus === 'Absent' ? 'active' : ''}`}
                        onClick={() => handleMarkAttendance(student.id, 'Absent')}
                      >
                        Absent
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className={cumulativePercent < 75 ? 'low-attendance' : ''}>
                      {cumulativePercent}% 
                      {cumulativePercent < 75 && ' (Critical)'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}