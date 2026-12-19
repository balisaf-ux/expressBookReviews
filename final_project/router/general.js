const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Register a new user
public_users.post("/register", (req,res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required."});
  }
  if (!isValid(username)) {
    return res.status(409).json({message: "User already exists!"});
  }

  users.push({ username, password });
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).send(JSON.stringify(book, null, 4));
  }
  return res.status(404).json({message: `Book with ISBN ${isbn} not found.`});
 });

// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author.toLowerCase();
  const matches = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author.toLowerCase() === author) {
      matches[isbn] = books[isbn];
    }
  });
  if (Object.keys(matches).length > 0) {
    return res.status(200).send(JSON.stringify(matches, null, 4));
  }
  return res.status(404).json({message: `No books found by author ${req.params.author}.`});
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title.toLowerCase();
  const matches = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title.toLowerCase() === title) {
      matches[isbn] = books[isbn];
    }
  });
  if (Object.keys(matches).length > 0) {
    return res.status(200).send(JSON.stringify(matches, null, 4));
  }
  return res.status(404).json({message: `No books found with title ${req.params.title}.`});
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  }
  return res.status(404).json({message: `Book with ISBN ${isbn} not found.`});
});

// ---------------------------------------------------------------------------
// Tasks 10-13: the same lookups using Promises / async-await with Axios
// ---------------------------------------------------------------------------

// Task 10: Get the list of all books using async-await with Axios
const getAllBooks = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

public_users.get('/async/books', async (req, res) => {
  try {
    const data = await getAllBooks();
    return res.status(200).send(JSON.stringify(data, null, 4));
  } catch (error) {
    return res.status(500).json({message: "Error retrieving books", error: error.message});
  }
});

// Task 11: Get book details by ISBN using a Promise with Axios
const getBookByISBN = (isbn) => {
  return new Promise((resolve, reject) => {
    axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
      .then(response => resolve(response.data))
      .catch(error => reject(error));
  });
};

public_users.get('/async/isbn/:isbn', (req, res) => {
  getBookByISBN(req.params.isbn)
    .then(data => res.status(200).send(JSON.stringify(data, null, 4)))
    .catch(error => {
      const status = error.response ? error.response.status : 500;
      res.status(status).json({message: `Book with ISBN ${req.params.isbn} not found.`});
    });
});

// Task 12: Get book details by author using async-await with Axios
const getBooksByAuthor = async (author) => {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
};

public_users.get('/async/author/:author', async (req, res) => {
  try {
    const data = await getBooksByAuthor(req.params.author);
    return res.status(200).send(JSON.stringify(data, null, 4));
  } catch (error) {
    const status = error.response ? error.response.status : 500;
    return res.status(status).json({message: `No books found by author ${req.params.author}.`});
  }
});

// Task 13: Get book details by title using async-await with Axios
const getBooksByTitle = async (title) => {
  const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
  return response.data;
};

public_users.get('/async/title/:title', async (req, res) => {
  try {
    const data = await getBooksByTitle(req.params.title);
    return res.status(200).send(JSON.stringify(data, null, 4));
  } catch (error) {
    const status = error.response ? error.response.status : 500;
    return res.status(status).json({message: `No books found with title ${req.params.title}.`});
  }
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
