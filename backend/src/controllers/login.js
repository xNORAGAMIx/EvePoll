import Teacher from "../models/teacher.js";

export const TeacherLogin = async (req, res) => {
  // Generate a random username for the teacher
  const randomNumber = Math.floor(1000 + Math.random() * 9000);

  let teacherUsername = `teacher${randomNumber}`;

  // Check if the username already exists
  const existingTeacher = await Teacher.findOne({ username: teacherUsername });
  if (existingTeacher) {
    return res.status(400).json({
      status: "error",
      message: "Username already exists, please try again.",
    });
  }

  // Create a new teacher with the generated username and save it
  let newTeacher = new Teacher({ username: teacherUsername });
  newTeacher.save();

  // Respond with the new teacher's username
  let username = newTeacher.username;
  res.status(201).json({
    status: "success",
    username,
  });
};
