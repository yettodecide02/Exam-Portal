import React, { useState, useEffect, useRef } from "react";
import { Clock } from "lucide-react";

export default function ExamTimer({
  examId,
  submissionId,
  durationMinutes,
  onTimeExpired,
}) {
  const [timeLeft, setTimeLeft] = useState(null);
  const onTimeExpiredRef = useRef(onTimeExpired);
  const hasExpiredRef = useRef(false);
  const storageKey = `exam_start_${submissionId}`;

  useEffect(() => {
    onTimeExpiredRef.current = onTimeExpired;
  }, [onTimeExpired]);

  // Initialize timer on mount
  useEffect(() => {
    const initializeTimer = () => {
      // Check if we have a stored start time
      const storedStartTime = localStorage.getItem(storageKey);

      let startTime;

      if (storedStartTime) {
        // Use existing start time from localStorage
        startTime = new Date(storedStartTime);
        console.log("Timer: Using stored start time:", startTime);
      } else {
        // First time starting - create new start time
        startTime = new Date();
        localStorage.setItem(storageKey, startTime.toISOString());
        console.log("Timer: Created new start time:", startTime);
      }

      // Calculate remaining time
      const endTime = new Date(startTime.getTime() + durationMinutes * 60000);
      const now = new Date();
      const remaining = Math.max(0, Math.floor((endTime - now) / 1000));

      console.log("Timer: Remaining seconds:", remaining);
      setTimeLeft(remaining);

      // If already expired, call handler immediately
      if (remaining === 0 && !hasExpiredRef.current) {
        hasExpiredRef.current = true;
        localStorage.removeItem(storageKey);
        onTimeExpiredRef.current();
      }
    };

    initializeTimer();
  }, [durationMinutes, submissionId, storageKey]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft === null || timeLeft === 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!hasExpiredRef.current) {
            hasExpiredRef.current = true;
            localStorage.removeItem(storageKey);
            onTimeExpiredRef.current();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, storageKey]);

  if (timeLeft === null) {
    return (
      <div className="flex items-center gap-2 text-gray-600 font-medium">
        <Clock size={20} /> Initializing...
      </div>
    );
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const totalSeconds = durationMinutes * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;

  let colorClass = "text-green-700 bg-green-100";
  if (timeLeft <= 60) colorClass = "text-red-700 bg-red-100 animate-pulse";
  else if (timeLeft <= totalSeconds * 0.2)
    colorClass = "text-yellow-700 bg-yellow-100";

  return (
    <div className="flex items-center gap-3">
      {/* Circular Progress */}
      <div className="relative w-12 h-12">
        <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 36 36">
          <circle
            className="text-gray-300"
            strokeWidth="3"
            stroke="currentColor"
            fill="none"
            cx="18"
            cy="18"
            r="16"
          />
          <circle
            className={`stroke-current ${colorClass.split(" ")[0]}`}
            strokeWidth="3"
            strokeDasharray="100"
            strokeDashoffset={100 - progress}
            strokeLinecap="round"
            fill="none"
            cx="18"
            cy="18"
            r="16"
          />
        </svg>
        <Clock
          size={20}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-700"
        />
      </div>

      {/* Time Text */}
      <span
        className={`px-3 py-1 rounded-lg font-semibold text-sm ${colorClass}`}
      >
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}
