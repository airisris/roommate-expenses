import { useState } from "react";
import { useEffect } from "react";
import {
  Paper,
  Typography,
  Box,
  Button,
  Checkbox,
} from "@mui/material";
import { Link as RouterLink } from "react-router";
import Container from "@mui/material/Container";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { toast } from "sonner";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

function ExpensePage() {
  const [sortBy, setSortBy] = useState("allExpenses");
  const [selectedCategory, setSelectedCategory] = useState("all");

  

  // define default category
  const defaultCategories = [
    { id: "default1", label: "Rent" },
    { id: "default2", label: "Utilities" },
    { id: "default3", label: "Food & Groceries" },
    { id: "default4", label: "Supplies" },
    { id: "default5", label: "Entertainment" },
    { id: "default6", label: "Other" },
  ];

  // load custom categories
  const customCategoriesInLocalStorage =
    localStorage.getItem("customCategories");
  const customCategories = customCategoriesInLocalStorage
    ? JSON.parse(customCategoriesInLocalStorage)
    : [];

  const combinedCategories = [...defaultCategories, ...customCategories];

  // load roommates
  const roommatesInLocalStorage = localStorage.getItem("notes");
  const [roommates, setRoommates] = useState(
    roommatesInLocalStorage ? JSON.parse(roommatesInLocalStorage) : []
  );

  // load expenses
  const expensesInLocalStorage = localStorage.getItem("expenses");
  const [expenses, setExpenses] = useState(
    expensesInLocalStorage ? JSON.parse(expensesInLocalStorage) : []
  );

  // find the category from the local storage based on the category id in the expense
  const getCategoryLabel = (expense) => {
    const selectedCategory = combinedCategories.find(
      (c) => c.id === expense.category
    );
    if (selectedCategory) {
      return selectedCategory.label;
    } else {
      return "No Category";
    }
  };

  // delete expense function
  const handleDelete = (expense) => {
    // confirmation alert
    const confirmDelete = confirm(
      "Are you sure you want to remove this expense?"
    );
    if (confirmDelete) {
      // remove expense from list and update list in local storage
      const updatedExpenses = expenses.filter((item) => item.id !== expense.id);
      setExpenses(updatedExpenses);
      localStorage.setItem("expenses", JSON.stringify(updatedExpenses));

      // update roommates' moneyOwed
      const updatedRoommates = roommates.map((roommate) => {
        if (expense.expenseRoommates.includes(roommate.id)) {
          return {
            ...roommate,
            moneyOwed: Math.max(0, roommate.moneyOwed - expense.splitAmount),
          };
        }
        return roommate;
      });

      setRoommates(updatedRoommates);
      localStorage.setItem("notes", JSON.stringify(updatedRoommates));

      toast("Expense has been deleted");
    }
  };

  // checkbox handling
  const handleCheckBox = (expenseId, roommateId) => {
    const updatedExpenses = expenses.map((expense) => {
      // find correct expense from expense list
      if (expense.id === expenseId) {
        // error checking (check if empty)
        const paidRoommates = expense.paidRoommates
          ? [...expense.paidRoommates]
          : [];

        // find index of checking roommate
        const index = paidRoommates.indexOf(roommateId);
        if (index > -1) {
          // if roommate already exists (id>=0), remove from paidRoommates list
          paidRoommates.splice(index, 1);
        } else {
          // add roommate to paidRoommates list
          paidRoommates.push(roommateId);
        }

        // create new expense object with updated paidRoommates list
        return {
          ...expense,
          paidRoommates,
        };
      }
      return expense;
    });

    // update expense list to localstorage
    setExpenses(updatedExpenses);
    localStorage.setItem("expenses", JSON.stringify(updatedExpenses));
  };

  const filteredExpenses = expenses
   .filter((n) => {
      if (selectedCategory === "all") {
        return true;
      } else if (n.category === selectedCategory) {
        return true;
      }
        return false;
    })

        .filter((n) => {
          if (sortBy === "allExpenses") {
            return true;
          } else if (sortBy === "pending") {
            return n.expenseRoommates.length - n.paidRoommates.length > 0
              ? true
              : false;
          } else if (sortBy === "completed") {
            return n.expenseRoommates.length - n.paidRoommates.length === 0
              ? true
              : false;
          }
          return false;
        })
  return (
    <Container
      maxWidth="md"
      sx={{ py: "40px", minHeight: "80vh", width: "100vw" }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: "10px",
        }}
      >
        <Box>
          <Button variant="contained" component={RouterLink} to={`/add`}>
            <AddIcon /> Expense
          </Button>
        </Box>
        <Box>
          <FormControl sx={{ minWidth: "160px", pr: "10px" }} size="small">
            <InputLabel
              id="demo-simple-select-label"
              sx={{ bgcolor: "white", pr: "7px" }}
            >
              Category
            </InputLabel>
            <Select
              defaultValue={"all"}
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              label="Category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)} // set category useState
            >
              <MenuItem value={"all"}>All Categories</MenuItem>
              {/* render all the categories */}
              {combinedCategories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {category.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ width: "160px" }} size="small">
            <InputLabel
              id="demo-select-small-label"
              sx={{ bgcolor: "white", pr: "7px" }}
            >
              Filter By
            </InputLabel>
            <Select
              defaultValue={"allExpenses"}
              labelId="demo-select-small-label"
              id="demo-select-small"
              label="Sort By"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <MenuItem value={"allExpenses"}>All Expenses</MenuItem>
              <MenuItem value={"pending"}>Pending</MenuItem>
              <MenuItem value={"completed"}>Completed</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>
      {filteredExpenses.length === 0 ? (
          <Box sx={{ mt: 4, width: "100%", textAlign: "center" }}>
            <Typography variant="h6" color="text.secondary">
              No expenses found in this category and filter.
            </Typography>              
          </Box>
      ) : (
        filteredExpenses.map((expense) => {
          const pendingCount = expense.expenseRoommates.length - (expense.paidRoommates?.length || 0);
          return(
          <Paper elevation={3} sx={{ p: "20px", mt: "20px" }}>
            <Box sx={{ height: "100%", width: "100%" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                  mb: "10px",
                }}
              >
                <Box>
                  <Typography variant="h6">
                    {getCategoryLabel(expense)}
                  </Typography>
                </Box>
                <Box>
                  <Chip
                      label={pendingCount === 0 ? "completed" : `pending (${pendingCount})`}
                      sx={{
                        bgcolor: pendingCount === 0 ? "green" : "orange",
                        color: "white",
                      }}
                    />
                </Box>
              </Box>
              <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="simple table">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell align="right">Paid</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {expense.expenseRoommates.map((rId) => {
                      const roommate = roommates.find((r) => r.id === rId);
                      const isPaid =
                        expense.paidRoommates?.includes(rId) || false;

                      return (
                        <TableRow
                          key={rId}
                          sx={{
                            "&:last-child td, &:last-child th": { border: 0 },
                          }}
                        >
                          <TableCell component="th" scope="row">
                            {roommate ? roommate.name : "Unknown"}
                          </TableCell>
                          <TableCell align="right">
                            RM {expense.splitAmount.toFixed(2)}
                          </TableCell>
                          <TableCell align="right">
                            <Checkbox
                              checked={!!isPaid}
                              onChange={() => handleCheckBox(expense.id, rId)}
                              disabled={rId === expense.paidBy}
                              inputProps={{
                                "aria-label": "payment status checkbox",
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                  mt: "10px",
                }}
              >
                <Box>
                  <Typography variant="h6">
                    Total Amount: RM {expense.totalAmount.toFixed(2)}
                  </Typography>
                </Box>
                <Box>
                  <Button color="error" onClick={() => handleDelete(expense)}>
                    <DeleteIcon sx={{ width: "17px" }} />
                    Delete
                  </Button>
                </Box>
              </Box>
            </Box>
          </Paper>
        )}))} 
      
    </Container>
  );
}

export default ExpensePage;
