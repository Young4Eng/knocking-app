"use client";
import { useState, useEffect } from "react";
import { db } from "../firebase"; 
import { collection, addDoc, onSnapshot, doc } from "firebase/firestore";

export default function TabletApp() {
  const [status, setStatus] = useState("none"); // none, pending, accepted, wait, rejected
  const [reqId, setReqId] = useState(null);
  
  // 💡 3가지 입력값을 저장할 공간 만들기
  const [studentName, setStudentName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [reason, setReason] = useState("");

  const handleSubmit = async () => {
    // 3개 중 하나라도 안 적으면 알림 띄우기
    if (!studentName || !teacherName || !reason) {
      return alert("이름, 선생님, 용무를 모두 적어주세요!");
    }
    
    // 파이어베이스에 3가지 정보 모두 저장하기
    const docRef = await addDoc(collection(db, "requests"), {
      studentName: studentName,
      teacherName: teacherName,
      reason: reason,
      status: "pending",
      timestamp: new Date(),
    });
    setReqId(docRef.id);
    setStatus("pending");
  };

  useEffect(() => {
    if (!reqId) return;
    
    const unsub = onSnapshot(doc(db, "requests", reqId), (doc) => {
      const data = doc.data();
      if (data?.status !== "pending") {
        setStatus(data.status);
        setTimeout(() => {
          setStatus("none");
          setStudentName("");
          setTeacherName("");
          setReason("");
        }, 5000); // 5초 뒤 초기화
      }
    });
    return () => unsub();
  }, [reqId]);

  if (status === "pending") return <h1 className="text-4xl text-center mt-32 font-bold">선생님 응답을 기다리는 중입니다...⏳</h1>;
  if (status === "accepted") return <h1 className="text-6xl text-center mt-32 text-green-500 font-bold">🟢 들어오세요!</h1>;
  if (status === "wait") return <h1 className="text-6xl text-center mt-32 text-yellow-500 font-bold">🟡 문 앞 대기</h1>;
  if (status === "rejected") return <h1 className="text-6xl text-center mt-32 text-red-500 font-bold">🔴 지금은 바쁩니다</h1>;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-10">
      <h1 className="text-4xl font-bold mb-10 text-gray-800">교무실 호출 시스템</h1>
      
      {/* 💡 3가지 입력칸 추가 */}
      <div className="flex flex-col gap-4 mb-8 w-96">
        <input
          type="text"
          placeholder="1. 학생 이름 (예: 홍길동)"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          className="p-4 text-xl border-2 border-gray-300 rounded-lg text-black"
        />
        <input
          type="text"
          placeholder="2. 찾는 선생님 (예: 김교사)"
          value={teacherName}
          onChange={(e) => setTeacherName(e.target.value)}
          className="p-4 text-xl border-2 border-gray-300 rounded-lg text-black"
        />
        <input
          type="text"
          placeholder="3. 방문 용무 (예: 질문, 상담 등)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="p-4 text-xl border-2 border-gray-300 rounded-lg text-black"
        />
      </div>

      <button onClick={handleSubmit} className="px-10 py-5 bg-blue-600 text-white text-3xl font-bold rounded-xl shadow-lg hover:bg-blue-700 w-96">
        호출하기 🔔
      </button>
    </div>
  );
}