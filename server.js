const express = require('express');

const mysql = require('mysql2'); 

const {v4: uuid} = require('uuid')

const PORT = 6066;

const app = express();
app.use(express.json());


const database = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Supa@11243',
    database: 'codewave'
});

database.connect((error)=> {
    if (error){
        console.log('Error connecting to database', error.message)
    } else {
        console.log('Database connected successfully')
    }
})

// Create table
database.query("CREATE TABLE IF NOT EXISTS students (id VARCHAR(200) PRIMARY KEY NOT NULL, full_name VARCHAR(200) NOT NULL, stack ENUM('frontend','backend','fullstack') NOT NULL, email VARCHAR(200) UNIQUE NOT NULL)",
    (error) => {
        if (error) {
            console.log('Error creating table:', error.message);
        } else {
            console.log('Table successfully created or exists');
        }
 });


//  Create table
database.query('CREATE TABLE IF NOT EXIST scores(id VARCHAR(100) PRIMARY KEY NOT NULL, student_id VARCHAR(200) NOT NULL, punctuality_score INT NOT NULL, assignment_score INT NOT NULL, total_score INT NOT NULL FOREIGN KEY(student_id)REFERENCE students(id) ON DELETE CASCADE)',
    (error)=>{
        if (error) {
            console.log('Error creating table:', error.message);
        } else {
            console.log('Table successfully created or Exists');
            
        }
 });


// Create student 
app.post('/students', (req, res) => {
    const { full_name, stack, email } = req.body;
    database.query(`INSERT INTO students(id, full_name, stack, email) VALUES(?, ?, ?, ?)`, [uuid(), full_name, stack, email], (error, data) => {
        if (error) {
            res.status(500).json({ message: 'Error Creating Student', error: error.message });
        } else {
            res.status(201).json({
                message: 'Student successfully created',
                data: data
            });
        }
    });
});


// Get all students
app.get('/students', (req, res)=>{
    database.query('SELECT * FROM students', (error, data)=>{
        if (error) {
            res.status(500).json('Error fetching student', error.message)
        } else {
            console.log(rows)
            res.status(200).json({
                message: 'All students',
                data: data
            })
        }
    })
})


// Get one student
app.get('/students/:id', (req,res)=>{
    const id = req.params.id;
    database.query('SELECT * FROM students WHERE id = ?', [id], (error, row)=>{
        if (error) { 
        res.status(500).json({message: 'Error fetching student', error: error.message})
    } else if (row.length === 0) {
        res.status(404).json({message: `Student with ID: ${id} not found`})
    } else {
        res.status(200).json({
            message: 'Student found',
            data: row 
        })
    }
})
});


// Update stack
app.put('/students/:id', (req, res)=> {
    const {id} = req.params;
    const { full_name, stack, email} = req.body;
    database.query('UPDATE students SET full_name = ?, stack = ?, email =? WHERE id = ?', [full_name, stack, email], (error, row) => {
        if (error) {
           res.status(500).json({message: 'Error update student', error:error.message}) 
        } else if (row.affectedRows === 0) {
            res.status(404).json({message: `Student with ID: ${id} not found`})
        } else {
            res.status(200).json({message: 'Student updated successfully'})
        }
    })
}); 


// Delete
app.delete('/students/:id', (req, res) =>{
    const {id} = req.params;
    database.query('DELETE FROM students WHERE id = ?', [id], (error, result)=>{
        if (error) {
            res.status(500).json({message: 'Error deleting student', error:error.message});
        } else if (result.affectedRows === 0) {
            res.status(404).json({message: `Student with ID: ${id} not found`})
        } else {
            res.status(200).json({
                message: 'Student deleted successfully'
            });
        }
        })
});


// Add one score
app.post("/score", (req, res) => {
  const { student_id, punctuality_score, assignment_score } = req.body;
  const total_score = punctuality_score + assignment_score;

  database.query(
    `INSERT INTO scores(id, student_id, punctuality_score, assignment_score, total_score) VALUES (?,?,?,?,?)`,
    [uuid(), student_id, punctuality_score, assignment_score, total_score],
    (err, data) => {
      if (err) {
        res.status(500).json({ message: "Error inserting score", error: err.message });
      } else {
        res.status(200).json({ message: "Score inserted successfully" });
      }
    }
  );
});


// Get all scores
app.get("/scores", (req, res) => {
  database.query(`SELECT * FROM scores`, (err, data) => {
    if (err) {
      res.status(500).json({ message: "Error fetching scores", error: err.message });
    } else {
      res.status(200).json({ message: "All scores", data });
    }
  });
});



app.listen (PORT, ()=>{
    console.log(`Server is istening to PORT: ${PORT}`);
})

