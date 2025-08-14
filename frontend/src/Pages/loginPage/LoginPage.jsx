import { useState } from "react";
import stars from "../../assets/spark.svg";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// Assuming apiUrl is configured correctly elsewhere
let apiUrl =
  import.meta.env.VITE_NODE_ENV === "production"
    ? import.meta.env.VITE_API_BASE_URL
    : "http://localhost:3000";

const LoginPage = () => {
  const [selectedRole, setSelectedRole] = useState("student"); // Default selection to 'student'
  const navigate = useNavigate();

  const selectRole = (role) => {
    setSelectedRole(role);
  };

  const continueToPoll = async () => {
    if (selectedRole === "teacher") {
      try {
        let teacherlogin = await axios.post(`${apiUrl}/teacher-login`);
        sessionStorage.setItem("username", teacherlogin.data.username);
        navigate("/teacher-home-page");
      } catch (error) {
        console.error("Teacher login failed:", error);
        alert("Failed to log in as a teacher. Please try again.");
      }
    } else if (selectedRole === "student") {
      navigate("/student-home-page");
    } else {
      alert("Please select a role.");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-white">
      <div className="text-center mx-auto">
        {/* Intervue Poll Button */}
        <div className="mb-6 inline-flex items-center justify-center bg-[#7565D9] text-white rounded-full font-medium text-sm px-4 py-2">
          <img src={stars} className="mr-2" alt="Sparkle icon" />
          Intervue Poll
        </div>

        {/* Title */}
        <p className="text-5xl text-gray-800">
          Welcome to the
          <b> Live Polling System</b>
        </p>

        {/* Description */}
        <p className="mt-4 mb-10 text-lg text-gray-500">
          Please select the role that best describes you to begin using the live
          polling system
        </p>

        {/* Role Selection Boxes */}
        <div className="flex justify-center gap-6 mb-8">
          <div
            className={`w-[320px] p-6 rounded-xl bg-white border-2 cursor-pointer transition-all duration-300 ${
              selectedRole === "student"
                ? "border-[#8A63D2] border-2"
                : "border-gray-200"
            }`}
            onClick={() => selectRole("student")}
          >
            <p className="m-0 text-lg font-medium text-left text-gray-800">
              I&apos;m a Student
            </p>
            <span className="block text-sm text-gray-500 text-left mt-1">
              Lorem Ipsum is simply dummy text of the printing and typesetting
              industry
            </span>
          </div>

          <div
            className={`w-[320px] p-6 rounded-xl bg-white border-2 cursor-pointer transition-all duration-300 ${
              selectedRole === "teacher"
                ? "border-[#8A63D2] border-2"
                : "border-gray-200"
            }`}
            onClick={() => selectRole("teacher")}
          >
            <p className="m-0 text-lg font-medium text-left text-gray-800">
              I&apos;m a Teacher
            </p>
            <span className="block text-sm text-gray-500 text-left mt-1">
              Submit answers and view live poll results in real-time.
            </span>
          </div>
        </div>

        {/* Continue Button */}
        <div
          className="bg-gradient-to-r from-[#A881D9] to-[#6559D1] hover:opacity-90 transition-opacity text-white px-20 py-3 text-lg font-semibold mx-80 rounded-full flex justify-center"
          onClick={continueToPoll}
        >
          Continue
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
