import { useState } from "react";
import stars from "../../assets/spark.svg";
import { useNavigate } from "react-router-dom";

const StudentLandingPage = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");

  const handleStudentLogin = async (e) => {
    e.preventDefault();

    if (name.trim()) {
      try {
        sessionStorage.setItem("username", name);
        navigate("/poll-question");
      } catch (error) {
        console.error("Error logging in student:", error);
        alert("Error connecting to the server. Please try again.");
      }
    } else {
      alert("Please enter your name");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen w-1/2 mx-auto">
      <div className="text-center">
        {/* Intervue Poll Button */}
        <div className="mb-5 px-4 py-1 rounded-full text-white text-sm font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center gap-1 mx-80">
          <img src={stars} alt="" className="w-4" />
          Intervue Poll
        </div>

        {/* Title */}
        <h3 className="text-2xl font-bold">
          Let&apos;s <b>Get Started</b>
        </h3>

        {/* Description */}
        <p className="mb-8 text-gray-500">
          If you&apos;re a student, you&apos;ll be able to{" "}
          <b className="text-black">submit your answers</b>, participate in live
          polls, and see how your responses compare with your classmates.
        </p>

        {/* Form */}
        <form>
          <div className="w-1/2 mx-auto my-4 text-left">
            <p className="mb-2 font-medium">Enter your Name</p>
            <input
              type="text"
              className="w-full rounded-md bg-gray-100 border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-400"
              required
              onChange={(e) => setName(e.target.value)}
            />
            <div
              onClick={handleStudentLogin}
              className="flex justify-center w-32 mt-4 px-6 py-2 rounded-full text-white bg-gradient-to-r from-purple-500 to-blue-500"
            >
              Continue
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentLandingPage;
