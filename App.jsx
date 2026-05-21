import React from 'react';

export default function UniversityAutomationDashboard() {
  const departments = {
    CS: {
      passingMarks: 50,
      grading: 'relative',
    },
    SE: {
      passingMarks: 50,
      grading: 'relative',
    },
    Psychology: {
      passingMarks: 50,
      grading: 'absolute',
    },
    HR: {
      passingMarks: 50,
      grading: 'absolute',
    },
  };

  const [teacherName, setTeacherName] = React.useState('');
  const [selectedDepartment, setSelectedDepartment] = React.useState('CS');
  const [semesterInfo, setSemesterInfo] = React.useState('');
  const [sectionInfo, setSectionInfo] = React.useState('');

  const [students, setStudents] = React.useState(() => {
    const savedStudents = localStorage.getItem('university_students');

    return savedStudents
      ? JSON.parse(savedStudents)
      : [
    {
      id: 1,
      rollNo: 'CS-001',
      section: 'A',
      name: 'Ali Khan',
      department: 'CS',
      semester: '5th',
      attendance: 86,
      marks: 88,
      grade: 'A',
    },
    {
      id: 2,
      rollNo: 'SE-002',
      section: 'B',
      name: 'Ahmed Raza',
      department: 'SE',
      semester: '3rd',
      attendance: 71,
      marks: 74,
      grade: 'B',
    },
    {
      id: 3,
      rollNo: 'PSY-003',
      section: 'A',
      name: 'Sara Noor',
      department: 'Psychology',
      semester: '7th',
      attendance: 92,
      marks: 95,
      grade: 'A+',
    },
  ];
  });

  React.useEffect(() => {
    localStorage.setItem(
      'university_students',
      JSON.stringify(students)
    );
  }, [students]);

  const saveAsPDF = () => {
    const printContents = document.getElementById('student-report');

    if (!printContents) {
      alert('Student report not found');
      return;
    }

    const newWindow = window.open('', '_blank', 'width=1200,height=800');

    if (!newWindow) {
      alert('Please allow popups to save PDF');
      return;
    }

    newWindow.document.write(`
      <html>
        <head>
          <title>University Student Report</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
            }

            h1 {
              text-align: center;
              margin-bottom: 20px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }

            th, td {
              border: 1px solid #ccc;
              padding: 10px;
              text-align: left;
            }

            th {
              background: #f3f4f6;
            }
          </style>
        </head>

        <body>
          <h1>University Student Report</h1>
          <p><strong>Teacher:</strong> ${teacherName || 'N/A'}</p>
          <p><strong>Department:</strong> ${selectedDepartment || 'N/A'}</p>
          ${printContents.innerHTML}
        </body>
      </html>
    `);

    newWindow.document.close();
    newWindow.focus();
    newWindow.print();
  };

  const [newStudent, setNewStudent] = React.useState({
    rollNo: '',
    section: '',
    name: '',
    department: 'CS',
    semester: '',
    attendance: '',
    marks: '',
  });

  const calculateGrade = (marks, department, highestMarks) => {
    const dept = departments[department] || departments['CS'];

    if (marks === highestMarks && highestMarks > 0) {
      return 'A+';
    }

    if (marks < dept.passingMarks) {
      return 'F';
    }

    if (marks >= 80) return 'A';
    if (marks >= 70) return 'B+';
    if (marks >= 60) return 'B-';
    if (marks >= 50) return 'C';

    return 'F';
  };

  const recalculateAllGrades = (studentsList) => {
    const highestMarks = Math.max(
      ...studentsList.map((s) => Number(s.marks)),
      0
    );

    return studentsList.map((student) => ({
      ...student,
      grade: calculateGrade(
        Number(student.marks),
        student.department,
        highestMarks
      ),
    }));
  };

  const getHighestMarks = () => {
    return Math.max(...students.map((s) => s.marks), 0);
  };

  const editStudent = (id, field, value) => {
    const updatedStudents = students.map((student) => {
      if (student.id === id) {
        if (field === 'rollNo' && !isRollNoUnique(value, id)) {
          alert('Roll No already exists');
          return student;
        }

        const updatedStudent = {
          ...student,
          [field]: field === 'attendance' || field === 'marks'
            ? Number(value)
            : value,
        };

        const highestMarks = getHighestMarks();

        if (field === 'marks' || field === 'department') {
          updatedStudent.grade = calculateGrade(
            field === 'marks' ? Number(value) : updatedStudent.marks,
            field === 'department' ? value : updatedStudent.department,
            highestMarks
          );
        }

        return updatedStudent;
      }

      return student;
    });

    setStudents(recalculateAllGrades(updatedStudents));
  };

  const isRollNoUnique = (rollNo, currentId = null) => {
    return !students.some(
      (student) =>
        student.rollNo.toLowerCase() === rollNo.toLowerCase() &&
        student.id !== currentId
    );
  };

  const addStudent = () => {
    if (
      !newStudent.rollNo ||
      !newStudent.name ||
      !newStudent.department ||
      !newStudent.semester ||
      !newStudent.section
    ) {
      alert('Please fill all required fields');
      return;
    }

    if (!isRollNoUnique(newStudent.rollNo)) {
      alert('Roll No already exists');
      return;
    }

    const marks = Number(newStudent.marks || 0);

    const highestMarks = Math.max(...students.map((s) => s.marks), marks);

    const student = {
      rollNo: newStudent.rollNo,
      section: newStudent.section,
      id: students.length + 1,
      name: newStudent.name,
      department: newStudent.department,
      semester: newStudent.semester,
      attendance: Number(newStudent.attendance || 0),
      marks,
      grade: calculateGrade(marks, newStudent.department, highestMarks),
    };

    const updatedList = [...students, student];
    setStudents(recalculateAllGrades(updatedList));

    setNewStudent({
      rollNo: '',
      section: '',
      name: '',
      department: selectedDepartment,
      semester: '',
      attendance: '',
      marks: '',
    });
  };
  

  const totalStudents = students.length;

  const passStudents = students.filter((s) => s.marks >= 50).length;
  const failStudents = students.filter((s) => s.marks < 50).length;
  const averageStudents = students.filter((s) => s.marks >= 60 && s.marks < 80).length;
  const avgAttendance = Math.round(
    students.reduce((acc, s) => acc + s.attendance, 0) / students.length
  );

  const avgMarks = Math.round(
    students.reduce((acc, s) => acc + s.marks, 0) / students.length
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto" id="student-report">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            University Automation Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Student Management, Attendance & Marks Automation System
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Teacher & Department Setup
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Teacher Name"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="border rounded-xl p-3"
            />

            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="border rounded-xl p-3"
            >
              <option value="CS">Computer Science</option>
              <option value="SE">Software Engineering</option>
              <option value="Psychology">Psychology</option>
              <option value="HR">HR</option>
            </select>

            

            
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-500">
              Total Students
            </h2>
            <p className="text-4xl font-bold mt-3">{totalStudents}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-500">
              Pass Students
            </h2>
            <p className="text-4xl font-bold mt-3">{passStudents}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-500">
              Fail Students
            </h2>
            <p className="text-4xl font-bold mt-3">{failStudents}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Add New Student
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <input
              type="text"
              placeholder="Roll No"
              value={newStudent.rollNo}
              onChange={(e) =>
                setNewStudent({ ...newStudent, rollNo: e.target.value })
              }
              className="border rounded-xl p-3"
            />

            <input
              type="text"
              placeholder="Section"
              value={newStudent.section}
              onChange={(e) =>
                setNewStudent({ ...newStudent, section: e.target.value })
              }
              className="border rounded-xl p-3"
            />

            <input
              type="text"
              placeholder="Student Name"
              value={newStudent.name}
              onChange={(e) =>
                setNewStudent({ ...newStudent, name: e.target.value })
              }
              className="border rounded-xl p-3"
            />

            <select
              value={newStudent.department}
              onChange={(e) =>
                setNewStudent({ ...newStudent, department: e.target.value })
              }
              className="border rounded-xl p-3"
            >
              <option value="CS">Computer Science</option>
              <option value="SE">Software Engineering</option>
              <option value="Psychology">Psychology</option>
              <option value="HR">HR</option>
            </select>

            <input
              type="text"
              placeholder="Semester"
              value={newStudent.semester}
              onChange={(e) =>
                setNewStudent({ ...newStudent, semester: e.target.value })
              }
              className="border rounded-xl p-3"
            />
          </div>

          <input
              type="number"
              placeholder="Attendance %"
              value={newStudent.attendance}
              onChange={(e) =>
                setNewStudent({ ...newStudent, attendance: e.target.value })
              }
              className="border rounded-xl p-3 mt-4 w-full"
            />

          <input
              type="number"
              placeholder="Marks"
              value={newStudent.marks}
              onChange={(e) =>
                setNewStudent({ ...newStudent, marks: e.target.value })
              }
              className="border rounded-xl p-3 mt-4 w-full"
            />

          <button
            onClick={addStudent}
            className="mt-5 bg-black text-white px-6 py-3 rounded-xl hover:opacity-90 transition"
          >
            Add Student
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              Student Records
            </h2>

            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-500">
                Live Student Database
              </div>

              <button
                onClick={saveAsPDF}
                className="bg-black text-white px-4 py-2 rounded-xl hover:opacity-90"
              >
                Save Now
              </button>
            </div>
          </div>

          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-4">ID</th>
                <th className="p-4 min-w-[220px]">Roll No</th>
                <th className="p-4">Section</th>
                <th className="p-4 min-w-[220px]">Student Name</th>
                <th className="p-4">Department</th>
                <th className="p-4">Semester</th>
                <th className="p-4">Attendance</th>
                <th className="p-4">Marks</th>
                <th className="p-4">Grade</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="p-4">{student.id}</td>
                  <td className="p-4">
                    <input
                      type="text"
                      value={student.rollNo}
                      onChange={(e) =>
                        editStudent(student.id, 'rollNo', e.target.value)
                      }
                      className="border rounded-lg px-4 py-2 min-w-[180px] w-full"
                    />
                  </td>

                  <td className="p-4">
                    <input
                      type="text"
                      value={student.section}
                      onChange={(e) =>
                        editStudent(student.id, 'section', e.target.value)
                      }
                      className="border rounded-lg px-4 py-2 min-w-[180px] w-full"
                    />
                  </td>
                  <td className="p-4 font-medium">
                    <input
                      type="text"
                      value={student.name}
                      onChange={(e) =>
                        editStudent(student.id, 'name', e.target.value)
                      }
                      className="border rounded-lg px-4 py-2 min-w-[180px] w-full"
                    />
                  </td>
                  <td className="p-4">
                    <input
                      type="text"
                      value={student.department}
                      onChange={(e) =>
                        editStudent(student.id, 'department', e.target.value)
                      }
                      className="border rounded-lg px-4 py-2 min-w-[180px] w-full"
                    />
                  </td>
                  <td className="p-4">
                    <input
                      type="text"
                      value={student.semester}
                      onChange={(e) =>
                        editStudent(student.id, 'semester', e.target.value)
                      }
                      className="border rounded-lg px-4 py-2 min-w-[180px] w-full"
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-28 bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-black h-3 rounded-full"
                          style={{ width: `${student.attendance}%` }}
                        />
                      </div>
                      <input
                        type="number"
                        value={student.attendance}
                        onChange={(e) =>
                          editStudent(student.id, 'attendance', e.target.value)
                        }
                        className="border rounded-lg px-4 py-2 min-w-[100px]"
                      />
                    </div>
                  </td>
                  <td className="p-4">
                    <input
                      type="number"
                      value={student.marks}
                      onChange={(e) =>
                        editStudent(student.id, 'marks', e.target.value)
                      }
                      className="border rounded-lg px-4 py-2 min-w-[120px]"
                    />
                  </td>
                  <td className="p-4">{student.grade}</td>
                  <td className="p-4">
                    <button
                      onClick={() => {
                        const updatedList = students.filter(
                          (s) => s.id !== student.id
                        );
                        setStudents(recalculateAllGrades(updatedList));
                      }}
                      className="bg-red-500 text-white px-4 py-2 rounded-xl hover:opacity-90"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mt-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Performance Diagram
          </h2>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="font-medium">Pass Students</span>
                <span>{passStudents}</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-5">
                <div
                  className="bg-green-500 h-5 rounded-full"
                  style={{ width: `${(passStudents / totalStudents) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="font-medium">Average Students</span>
                <span>{averageStudents}</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-5">
                <div
                  className="bg-yellow-500 h-5 rounded-full"
                  style={{ width: `${(averageStudents / totalStudents) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="font-medium">Fail Students</span>
                <span>{failStudents}</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-5">
                <div
                  className="bg-red-500 h-5 rounded-full"
                  style={{ width: `${(failStudents / totalStudents) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Attendance Automation
            </h2>

            <ul className="space-y-3 text-gray-700">
              <li>✅ Auto attendance percentage calculation</li>
              <li>✅ Low attendance warning system</li>
              <li>✅ Attendance analytics dashboard</li>
              <li>✅ Daily attendance records</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Marks Automation
            </h2>

            <ul className="space-y-3 text-gray-700">
              <li>✅ Auto grade calculation</li>
              <li>✅ Result generation</li>
              <li>✅ GPA tracking</li>
              <li>✅ Subject-wise performance analysis</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-500">
              Average Students
            </h2>
            <p className="text-4xl font-bold mt-3">{averageStudents}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-500">
              Average Marks
            </h2>
            <p className="text-4xl font-bold mt-3">{avgMarks}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
