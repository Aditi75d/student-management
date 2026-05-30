const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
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

    grade: {
        type: String
    },

    result: {
        type: String
    }

});


// ======================
// TRIGGER BEFORE SAVE
// ======================

studentSchema.pre("save", function(next){

    // Grade Calculation

    if(this.marks >= 90){
        this.grade = "A+";
    }
    else if(this.marks >= 80){
        this.grade = "A";
    }
    else if(this.marks >= 60){
        this.grade = "B";
    }
    else if(this.marks >= 40){
        this.grade = "C";
    }
    else{
        this.grade = "Fail";
    }

    // Pass / Fail Status

    if(this.marks >= 40){
        this.result = "Pass";
    }
    else{
        this.result = "Fail";
    }

    // Low Attendance Trigger

    if(this.attendance < 75){

        console.log(
            `WARNING: ${this.name} has low attendance (${this.attendance}%)`
        );

    }
    
    next();

});

module.exports = mongoose.model("Student", studentSchema);