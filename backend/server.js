const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());


// ======================
// MONGODB CONNECTION
// ======================

mongoose.connect("mongodb://127.0.0.1:27017/studentDB")
.then(() => {
    console.log("✅ MongoDB Connected");
})
.catch((err) => {
    console.log("❌ MongoDB Error:", err);
});


// ======================
// STUDENT SCHEMA
// ======================

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    course: {
        type: String,
        required: true
    },

    marks: {
        type: Number,
        required: true
    },

    attendance: {
        type: Number,
        required: true
    },

    grade: String,

    result: String

});


// ======================
// TRIGGER (AUTO GRADE & RESULT)
// ======================

studentSchema.pre("save", function(next){

    if(this.marks >= 80){
        this.grade = "A";
        this.result = "Pass";
    }
    else if(this.marks >= 60){
        this.grade = "B";
        this.result = "Pass";
    }
    else if(this.marks >= 40){
        this.grade = "C";
        this.result = "Pass";
    }
    else{
        this.grade = "Fail";
        this.result = "Fail";
    }

    next();

});

const Student = mongoose.model("Student", studentSchema);


// ======================
// HOME ROUTE
// ======================

app.get("/", (req,res)=>{

    res.send("Student Management System API Running");

});


// ======================
// ADD STUDENT
// ======================

app.post("/addStudent", async (req,res)=>{

    try{

        const {name,course,marks,attendance} = req.body;

        const student = new Student({
            name,
            course,
            marks,
            attendance
        });

        await student.save();

        res.json({
            success:true,
            message:"Student Added Successfully",
            student
        });

    }
    catch(err){

        res.status(500).json({
            success:false,
            message:err.message
        });

    }

});


// ======================
// GET ALL STUDENTS
// ======================

app.get("/students", async (req,res)=>{

    try{

        const students = await Student.find();

        res.json(students);

    }
    catch(err){

        res.status(500).json({
            success:false,
            message:err.message
        });

    }

});


// ======================
// REPORT CARD
// ======================

app.get("/report/:id", async (req,res)=>{

    try{

        const student = await Student.findById(req.params.id);

        if(!student){

            return res.status(404).json({
                message:"Student Not Found"
            });

        }

        res.json(student);

    }
    catch(err){

        res.status(500).json({
            success:false,
            message:err.message
        });

    }

});


// ======================
// PASS / FAIL STATISTICS
// ======================

app.get("/statistics", async (req,res)=>{

    try{

        const passed = await Student.countDocuments({
            result:"Pass"
        });

        const failed = await Student.countDocuments({
            result:"Fail"
        });

        res.json({
            passed,
            failed
        });

    }
    catch(err){

        res.status(500).json({
            message:err.message
        });

    }

});


// ======================
// DASHBOARD
// ======================

app.get("/dashboard", async (req,res)=>{

    try{

        const totalStudents =
            await Student.countDocuments();

        const avgMarks =
            await Student.aggregate([
                {
                    $group:{
                        _id:null,
                        averageMarks:{
                            $avg:"$marks"
                        }
                    }
                }
            ]);

        res.json({

            totalStudents,

            averageMarks:
                avgMarks.length > 0
                ? avgMarks[0].averageMarks
                : 0

        });

    }
    catch(err){

        res.status(500).json({
            message:err.message
        });

    }

});


// ======================
// DELETE STUDENT
// ======================

app.delete("/delete/:id", async (req,res)=>{

    try{

        await Student.findByIdAndDelete(req.params.id);

        res.json({
            message:"Student Deleted Successfully"
        });

    }
    catch(err){

        res.status(500).json({
            message:err.message
        });

    }

});


// ======================
// SERVER
// ======================

app.listen(5000, ()=>{

    console.log("🚀 Server running on port 5000");

});