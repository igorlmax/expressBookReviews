const express = require('express');
let books = require("./booksdb.js");
const {raw} = require("express");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  if (!req.body.username || !req.body.password) {
    return res.status(400).json({message: "Username and password are required"});
  }
  if (isValid(req.body.username)) {
    return res.status(400).json({message: "Username already exists"});
  }

  users.push({username: req.body.username, password: req.body.password});
  return res.status(200).json({message: "User registered successfully"});
});

let provideBookList = new Promise((resolve, reject) => {
  resolve(books);
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  provideBookList.then((books) => {
    return res.status(200).json(books);
  });
});

const provideBookListAsync = async () => {
  return books;
};

// Get book details based on ISBN.
public_users.get('/isbn/:isbn', async function (req, res) {
  const books = await provideBookListAsync();
  let book = books[req.params.isbn];
  if (book) {
    return res.status(200).json(book);
  } else {
    return res.status(300).json({message: "Book not found"});
  }
});

const provideBooksByAuthor = new Promise((resolve, reject) => {
  resolve(books);
});

public_users.get('/author/:author', function (req, res) {
  let author = provideBooksByAuthor.then((books) => {
    return books[Object.keys(books).find(key => books[key].author === req.params.author)];
  });

  if (author) {
    return res.status(200).json(author);
  } else {
    return res.status(300).json({message: "Author not found"});
  }
});

const betBooksByTitle = new Promise((resolve, reject) => {
  resolve(books);
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  //Write your code here
  let title = betBooksByTitle.then((books) => {
    return books[Object.keys(books).find(key => books[key].title === req.params.title)];
  });
  if (titles) {
    return res.status(200).json(titles);
  } else {
    return res.status(300).json({message: "Title not found"});
  }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  //Write your code here
  let isbn = req.params.isbn;
  let book = books[isbn];
  if (book) {
    return res.status(200).json(book);
  } else {
    return res.status(300).json({message: "Book not found"});
  }
});

module.exports.general = public_users;
