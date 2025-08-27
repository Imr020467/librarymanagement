const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

let books = [];
let members = [];
let loans = [];
let nextLoanId = 1;

// Routes
app.get("/api/books", (req, res) => res.json(books));
app.post("/api/books", (req, res) => {
  const { title, author, genre, isbn } = req.body;
  const book = { title, author, genre, isbn, status: "Available" };
  books.push(book);
  res.json(book);
});

app.get("/api/members", (req, res) => res.json(members));
app.post("/api/members", (req, res) => {
  const { name, email, phone, status } = req.body;
  const member = { name, email, phone, status };
  members.push(member);
  res.json(member);
});

app.get("/api/loans", (req, res) => res.json(loans));
app.post("/api/loans", (req, res) => {
  const { member, isbn, issued, due } = req.body;
  const book = books.find(b => b.isbn === isbn);
  if (!book || book.status !== "Available") {
    return res.status(400).json({ error: "Book not available" });
  }
  book.status = "Issued";
  const loan = { id: nextLoanId++, member, isbn, bookTitle: book.title, issued, due, status: "Issued" };
  loans.push(loan);
  res.json(loan);
});

app.put("/api/loans/:id/return", (req, res) => {
  const loan = loans.find(l => l.id == req.params.id);
  if (!loan || loan.status !== "Issued") return res.status(404).json({ error: "Loan not found" });
  loan.status = "Returned";
  const book = books.find(b => b.isbn === loan.isbn);
  if (book) book.status = "Available";
  res.json(loan);
});

app.put("/api/loans/:id/renew", (req, res) => {
  const loan = loans.find(l => l.id == req.params.id);
  if (!loan || loan.status !== "Issued") return res.status(404).json({ error: "Loan not found" });
  const { days } = req.body;
  let dueDate = new Date(loan.due);
  dueDate.setDate(dueDate.getDate() + days);
  loan.due = dueDate.toISOString().slice(0, 10);
  res.json(loan);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`📚 Library API running on http://localhost:${PORT}`));
