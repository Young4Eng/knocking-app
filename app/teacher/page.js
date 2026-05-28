"use client";
import { useState, useEffect } from "react";
import { db } from "../../firebase"; 
import { collection, query, where, onSnapshot, updateDoc, doc } from "firebase/firestore";

export default function TeacherApp() {
  const [requests, setRequests] = useState([]);
  const [isReady, setIsReady] = useState(false);

  // 알림 권한 받기
  const startWork = () => {
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        setIsReady(true);
      } else {
        alert("알림을 허용해야 팝업이 뜹니다! 브라우저 설정에서 알림을 켜주세요.");
      }
    });
  };

  // 실시간으로 학생 호출 감지하기
  useEffect(() => {
    if (!isReady) return;

    // 상태가 'pending(대기중)'인 호출만 가져옵니다.
    const q = query(collection(db, "requests"), where("status", "==", "pending"));
    const unsub = onSnapshot(q, (snapshot) => {
      const newReqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(newReqs);

      // 새 호출이 들어오면 윈도우 우측 하단에 팝업 띄우기
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const data = change.doc.data();
          
          // 💡 팝업 알림 생성
          const noti = new Notification("🔔 밖에서 학생이 찾습니다!", {
            body: `${data.studentName} 학생 -> ${data.teacherName} 선생님\n용무: ${data.reason}`,
          });

          // 💡 [추가된 마법의 코드] 알림을 클릭하면 해당 크롬 창을 맨 앞으로 강제로 띄움
          noti.onclick = function() {
            window.focus(); 
            this.close(); // 클릭하면 팝업 알림창은 닫아줌
          };
        }
      });
    });
    return () => unsub();
  }, [isReady]);

  // 선생님 응답 처리
  const handleReply = async (id, reply) => {
    await updateDoc(doc(db, "requests", id), { status: reply });
  };

  // 1. 처음 접속 시 '출근하기' 화면
  if (!isReady) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gray-100">
        <h1 className="text-4xl mb-8 font-bold text-gray-800">👨‍🏫 교무실 호출 수신함</h1>
        <p className="mb-8 text-xl text-gray-600">학생 호출 팝업을 받으려면 아래 버튼을 눌러주세요.</p>
        <button onClick={startWork} className="p-5 px-10 bg-blue-600 hover:bg-blue-700 text-white text-2xl font-bold rounded-lg shadow-lg transition-colors">
          출근하기 (알림 켜기)
        </button>
      </div>
    );
  }

  // 2. 출근 후 대시보드 화면
  return (
    <div className="p-10 min-h-screen bg-gray-50">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">선생님 알림 수신함 📬</h1>
      
      {requests.length === 0 ? (
        <p className="text-2xl text-gray-500 mt-10">현재 밖에서 대기 중인 학생이 없습니다.</p>
      ) : null}
      
      {/* 학생 목록 카드 */}
      <div className="grid gap-6">
        {requests.map((req) => (
          <div key={req.id} className="p-6 border-l-8 border-blue-500 rounded-lg bg-white shadow-md w-full max-w-4xl">
            <div className="mb-6">
              <p className="text-3xl font-bold text-black mb-3">🧑‍🎓 {req.studentName} 학생</p>
              <p className="text-xl text-gray-700 mb-1">👉 찾는 분: <span className="font-bold text-blue-600">{req.teacherName} 선생님</span></p>
              <p className="text-xl text-gray-700">📝 용무: {req.reason}</p>
            </div>
            
            <div className="flex gap-4">
              <button onClick={() => handleReply(req.id, "accepted")} className="flex-1 py-4 bg-green-500 hover:bg-green-600 text-white text-2xl font-bold rounded shadow transition-colors">🟢 들어와라</button>
              <button onClick={() => handleReply(req.id, "wait")} className="flex-1 py-4 bg-yellow-500 hover:bg-yellow-600 text-white text-2xl font-bold rounded shadow transition-colors">🟡 문 앞 대기</button>
              <button onClick={() => handleReply(req.id, "rejected")} className="flex-1 py-4 bg-red-500 hover:bg-red-600 text-white text-2xl font-bold rounded shadow transition-colors">🔴 돌아가라</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}