const StudentKickPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white text-center">
      {/* Top Pill Button */}
      <button className="flex items-center gap-1 bg-purple-600 text-white text-[10px] font-medium px-3 py-1 rounded-full mb-4">
        <span>✦</span> Intervue Poll
      </button>

      {/* Main Title */}
      <h1 className="text-xl font-semibold text-black">
        You&apos;ve been Kicked out !
      </h1>

      {/* Subtitle */}
      <p className="text-gray-500 text-sm mt-1 max-w-md">
        Looks like the teacher had removed you from the poll system. Please
        try again sometime.
      </p>
    </div>
  );
};

export default StudentKickPage;
