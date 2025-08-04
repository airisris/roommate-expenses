import { useState, useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router";
import { Paper, TextField, Typography, Box, Button } from "@mui/material";
import Container from "@mui/material/Container";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { nanoid } from "nanoid";
import { toast } from "sonner";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import AddIcon from "@mui/icons-material/Add";
import Checkbox from "@mui/material/Checkbox";

function AddExpensePage() {
  const navigate = useNavigate();

  // define default category
  const defaultCategories = [
    { id: "default1", label: "Rent" },
    { id: "default2", label: "Utilities" },
    { id: "default3", label: "Food & Groceries" },
    { id: "default4", label: "Supplies" },
    { id: "default5", label: "Entertainment" },
    { id: "default6", label: "Other" },
  ];

  // load custom category
  const customCategoriesInLocalStorage =
    localStorage.getItem("customCategories");
  const customCategories = customCategoriesInLocalStorage
    ? JSON.parse(customCategoriesInLocalStorage)
    : [];

  //default n custom categories
  const combinedCategories = [...defaultCategories, ...customCategories];

  // Load roommates
  const roommatesInLocalStorage = localStorage.getItem("notes");
  const [roommates, setRoommates] = useState(
    roommatesInLocalStorage ? JSON.parse(roommatesInLocalStorage) : []
  );

  // Load expenses
  const expensesInLocalStorage = localStorage.getItem("expenses");
  const [expenses, setExpenses] = useState(
    expensesInLocalStorage ? JSON.parse(expensesInLocalStorage) : []
  );

  const [categories] = useState(combinedCategories);
  const [category, setCategory] = useState(
    combinedCategories.length > 0 ? combinedCategories[0].id : ""
  );

  const [expenseRoommates, setExpenseRoommates] = useState([]);
  const [totalAmount, setTotalAmount] = useState("");
  const [paidBy, setPaidBy] = useState(
    roommates.length > 0 ? roommates[0].id : ""
  );

  useEffect(() => {
    setExpenseRoommates((prev) => {
      if (paidBy && !prev.includes(paidBy)) {
        return [...prev, paidBy];
      }
      return prev;
    });
  }, [paidBy]);

  const handleRadioChange = (event) => {
    setPaidBy(event.target.value);
  };

  // handle create new expense
  const handleAddNew = () => {
    if (
      totalAmount === "" ||
      category === "" ||
      paidBy === "" ||
      expenseRoommates.length === 0
    ) {
      toast.error("Please fill in all the fields");
      return;
    }

    const amount = parseFloat(totalAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid total amount");
      return;
    }

    // Record who paid (true) and who not (false)
    const paymentStatus = {};
    roommates.forEach((roommate) => {
      paymentStatus[roommate.id] = roommate.id === paidBy;
    });

    // Create expense object
    const newExpense = {
      id: nanoid(),
      category,
      totalAmount: amount,
      paidBy,
      date: Date.now(),
      splitAmount: Number((amount / expenseRoommates.length).toFixed(2)),
      isPending: true,
      expenseRoommates,
      paidRoommates: [paidBy],
    };

    const updatedExpenses = [newExpense, ...expenses];
    setExpenses(updatedExpenses);
    localStorage.setItem("expenses", JSON.stringify(updatedExpenses));

    // Update roommates' moneyOwed for involved roommates
    const updatedRoommates = roommates.map((roommate) => {
      if (expenseRoommates.includes(roommate.id)) {
        return {
          ...roommate,
          moneyOwed: roommate.moneyOwed + newExpense.splitAmount,
        };
      }
      return roommate;
    });

    setRoommates(updatedRoommates);
    localStorage.setItem("notes", JSON.stringify(updatedRoommates));

    toast.success("New expense has been added");
    navigate("/expense");
  };

  return (
    <Container maxWidth="sm" sx={{ py: "40px" }}>
      <Typography variant="h4">Add New Expense</Typography>
      <Paper elevation={3} sx={{ p: "20px", mt: "20px" }}>
        <TextField
          sx={{ my: "20px" }}
          fullWidth
          id="expense_amount"
          value={totalAmount}
          onChange={(e) => setTotalAmount(e.target.value)}
          type="number"
          label="Amount"
          variant="outlined"
        />
        <Box sx={{ display: "flex" }}>
          <FormControl fullWidth>
            <InputLabel id="note_category_label">Category</InputLabel>
            <Select
              labelId="note_category_label"
              id="note_category"
              label="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {/* 5. load the categories using .map - value pass in as category.id */}
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {category.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="contained"
            sx={{ height: "55px", ml: "10px" }}
            component={RouterLink}
            to="/categories"
            color="primary"
          >
            <AddIcon />
          </Button>
        </Box>
        <FormControl sx={{ mt: "20px" }}>
          <FormLabel id="paidby-radio-group-label">Who Paid?</FormLabel>
          <RadioGroup
            row
            aria-labelledby="paidby-radio-group-label"
            name="paidby-radio-group"
            value={paidBy}
            onChange={handleRadioChange}
          >
            {roommates.map((r) => (
              <FormControlLabel
                key={r.id}
                value={r.id}
                control={<Radio />}
                label={r.name}
              />
            ))}
          </RadioGroup>
        </FormControl>
        <Box>
          <FormControl sx={{ mt: "20px" }}>
            <FormLabel id="paidby-radio-group-label">
              Split Between Who?
            </FormLabel>
            {roommates.map((r) => (
              <FormControlLabel
                key={r.id}
                value={r.id}
                control={
                  <Checkbox
                    checked={expenseRoommates.includes(r.id)}
                    onChange={(e) => {
                      if (!e.target.checked && r.id === paidBy) {
                        // prevent unchecking the payer
                        return;
                      }

                      if (e.target.checked) {
                        // add roommate id
                        setExpenseRoommates([...expenseRoommates, r.id]);
                      } else {
                        // remove roommate id
                        setExpenseRoommates(
                          expenseRoommates.filter((id) => id !== r.id)
                        );
                      }
                    }}
                    value={r.id}
                  />
                }
                label={r.name}
              />
            ))}
          </FormControl>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            mt: "20px",
          }}
        >
          <Button variant="contained" color="primary" onClick={handleAddNew}>
            Create
          </Button>
          <Button component={RouterLink} to="/" variant="outlined">
            Cancel
          </Button>
        </Box>
      </Paper>
    </Container>
  );
}

export default AddExpensePage;
