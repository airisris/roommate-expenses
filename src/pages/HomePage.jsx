import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Toaster } from "sonner";
import { Link as RouterLink } from "react-router";
import {
  Typography,
  Box,
  Button,
  Container,
  InputLabel,
  MenuItem,
  FormControl,
  Select,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  Grid,
  Modal,
  TextField,
} from "@mui/material";
import CreateIcon from "@mui/icons-material/Create";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { nanoid } from "nanoid";

function HomePage() {
  // load roommates
  const roommatesInLocalStorage = localStorage.getItem("notes");
  const [roommates, setRoommates] = useState(
    roommatesInLocalStorage ? JSON.parse(roommatesInLocalStorage) : []
  );

  // load expenses (for balance calculation)
  const expensesInLocalStorage = localStorage.getItem("expenses");
  const normalizedExpenses = expensesInLocalStorage
    ? JSON.parse(expensesInLocalStorage).map((exp) => ({
        ...exp,
        paidRoommates: exp.paidRoommates || [], // makes it as array
      }))
    : [];

  const [expenses, setExpenses] = useState(normalizedExpenses);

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
  // create useStates for filtering
  const [selectedCategory, setSelectedCategory] = useState("allRoommates");
  const [sortBy, setSortBy] = useState("updated");

  // open modal states (for add/update roommate)
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openUpdateModal, setOpenUpdateModal] = useState(false);

  // create useState (for add/update roommates)
  const [newRoommateName, setNewRoommateName] = useState(""); // used for both add and update
  const [editRoommateId, setEditRoommateId] = useState(null);

  // calculate balance everytime expense list changes
  useEffect(() => {
    // map roommate ID to amounts
    // basically a constant that will hold roommate's id
    const moneyOwnedMap = {};

    // each roommate start with zero values
    roommates.forEach((roommate) => {
      moneyOwnedMap[roommate.id] = { moneyPaid: 0, moneyOwed: 0 };
    });

    // for each expense figure out who paid and who haven't
    expenses.forEach((expense) => {
      const payerId = expense.paidBy;

      if (!moneyOwnedMap[payerId]) {
        moneyOwnedMap[payerId] = { moneyPaid: 0, moneyOwed: 0 };
      }
      const paidRoommates = expense.paidRoommates || [];
      const unpaidRoommates = expense.expenseRoommates.filter(
        (rId) => !expense.paidRoommates?.includes(rId)
      );

      const splitAmount = expense.splitAmount;

      // payer gets positive RM for all unpaid shares
      moneyOwnedMap[payerId].moneyPaid += splitAmount * unpaidRoommates.length;

      // unpaid roommates owe negative splitAmount each
      unpaidRoommates.forEach((rId) => {
        moneyOwnedMap[rId].moneyOwed += splitAmount;
      });
    });

    // update roommates with balances
    const updatedRoommates = roommates.map((roommate) => ({
      ...roommate,
      // getting value from moneyOwnedMap object with key of rId
      moneyPaid: moneyOwnedMap[roommate.id].moneyPaid,
      moneyOwed: moneyOwnedMap[roommate.id].moneyOwed,
      balance:
        moneyOwnedMap[roommate.id].moneyPaid -
        moneyOwnedMap[roommate.id].moneyOwed,
    }));

    setRoommates(updatedRoommates);
    localStorage.setItem("roommates", JSON.stringify(updatedRoommates));
  }, [expenses]);

  // delete roommate function
  const handleDelete = (note) => {
    // confirmation alert
    const confirmDelete = confirm(
      "Are you sure you want to remove this roommate?"
    );
    if (confirmDelete) {
      // remove roommate from list and update list in local storage
      const updatedNotes = roommates.filter((item) => item.id !== note.id);
      setRoommates(updatedNotes);
      localStorage.setItem("notes", JSON.stringify(updatedNotes));
      toast.info("Roommate has been deleted");
    }
  };

  // add modal opener and useState setter (idk)
  const handleOpenAddModal = () => {
    setNewRoommateName("");
    setOpenAddModal(true);
  };

  // add modal closer
  const handleCloseAddModal = () => {
    setOpenAddModal(false);
  };

  // add new roommate function
  const handleAddRoommate = () => {
    // error checking
    if (!newRoommateName) {
      toast.error("Roommate name cannot be empty");
      return;
    }

    // prepare new roommate
    const newRoommate = {
      id: nanoid(),
      name: newRoommateName,
      moneyOwed: 0,
      moneyPaid: 0,
      balance: 0,
      createdAt: Date.now(),
    };

    // add roommate to list, and updating list in local storage
    const updatedRoommate = [...roommates, newRoommate];
    setRoommates(updatedRoommate);
    localStorage.setItem("notes", JSON.stringify(updatedRoommate));
    toast.success(`Added roommate: ${newRoommateName}`);
    // close add modal
    setOpenAddModal(false);
  };

  // update modal opener and useState setter (idk again)
  const handleOpenUpdateModal = (id, currentName) => {
    setEditRoommateId(id);
    setNewRoommateName(currentName);
    setOpenUpdateModal(true);
  };

  // update modal closer
  const handleCloseUpdateModal = () => {
    setOpenUpdateModal(false);
  };

  // update roommate function
  const handleUpdateRoommate = () => {
    // error checking
    if (newRoommateName === "") {
      toast.error("Roommate name cannot be empty");
    } else {
      // update roommate list with updated roommate data
      const updatedRoommates = roommates.map((roommate) => {
        if (roommate.id === editRoommateId) {
          return {
            ...roommate,
            name: newRoommateName,
          };
        }
        return roommate;
      });
      // update the roommate list in local storage
      setRoommates(updatedRoommates);
      localStorage.setItem("notes", JSON.stringify(updatedRoommates));
      toast.info("Roommate has been updated");
      // close update modal
      setOpenUpdateModal(false);
    }
  };

  const filteredRoommates = roommates
    .filter((n) => {
      if (selectedCategory === "allRoommates") {
        return true;
      } else if (selectedCategory === "owedMoney") {
        return n.balance >= 0 ? true : false;
      } else if (selectedCategory === "owesMoney") {
        return n.balance < 0 ? true : false;
      }
      return false;
    })

    .sort((a, b) => {
      if (sortBy === "updated") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (sortBy === "updatedlast") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      } else if (sortBy === "title") {
        return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
      }
    });

    

  return (
    <>
      <Container
        maxWidth="md"
        sx={{ py: "40px", minHeight: "80vh", width: "100vw" }}
      >
        <Box
          sx={{ display: "flex", justifyContent: "space-between", gap: "10px" }}
        >
          <Typography variant="h4">Balances</Typography>
          <Box>
            <FormControl sx={{ minWidth: "160px", pr: "10px" }} size="small">
              <InputLabel sx={{ bgcolor: "white", pr: "7px" }}>
                Category
              </InputLabel>
              <Select
                defaultValue={"all"}
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                label="Category"
              >
                <MenuItem key="allRoommates" value="allRoommates">
                  All Roommates
                </MenuItem>
                <MenuItem key="owesMoney" value="owesMoney">
                  Owes Money
                </MenuItem>
                <MenuItem key="owedMoney" value="owedMoney">
                  Owed Money
                </MenuItem>
              </Select>
            </FormControl>

            <FormControl sx={{ width: "160px" }} size="small">
              <InputLabel sx={{ bgcolor: "white", pr: "7px" }}>
                Sort By
              </InputLabel>
              <Select
                defaultValue={"updated"}
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                label="Sort By"
              >
                <MenuItem value={"updated"}>Latest Roomate</MenuItem>
                <MenuItem value={"updatedlast"}>Oldest Roomate</MenuItem>
                <MenuItem value={"title"}>Name</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
        <Grid container spacing={2} sx={{ mt: 5 }}>
          {filteredRoommates.length === 0 ? (
            <Box sx={{ mt: 4, width: "100%", textAlign: "center" }}>
              <Typography variant="h6" color="text.secondary">
                No roommates found in this category.
              </Typography>
            </Box>
          ) : (
            filteredRoommates.map((roommate) => {
              const isZeroBalance = roommate.moneyPaid === 0 && roommate.moneyOwed === 0;
              const balanceColor = isZeroBalance ? "orange" : roommate.balance >= 0 ? "green" : "red";
            return(
              <Grid key={roommate.id} item xs={12} sm={6} md={4}>
                <Card sx={{ width: "100%", minWidth: "200px" }}>
                  <CardContent>
                    <Typography gutterBottom variant="h6" component="div">
                      {roommate.name}
                    </Typography>
                    <Typography
                      gutterBottom
                      variant="h4"
                      component="div"
                      sx={{
                        color: balanceColor,
                      }}
                    >
                      RM {roommate.balance}
                    </Typography>
                    <Chip
                      size="small"
                      label={
                        roommate.balance >= 0 ? "Owed Money" : "Owes Money"
                      }
                      sx={{
                        bgcolor: balanceColor,
                        color: "white",
                      }}
                    />
                    <Divider sx={{ my: "20px" }} />
                    <Typography
                      component="div"
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      Total Paid: RM {roommate.moneyPaid}
                    </Typography>
                    <Typography
                      component="div"
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      Total Owed: RM {roommate.moneyOwed}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button
                      size="small"
                      onClick={() =>
                        handleOpenUpdateModal(roommate.id, roommate.name)
                      }
                    >
                      <CreateIcon sx={{ width: "17px" }} /> Edit
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() =>
                        roommate.moneyPaid != 0 || roommate.moneyOwed != 0
                          ? toast.error(
                              "Cannot delete a roommate with pending expenses"
                            )
                          : handleDelete(roommate)
                      }
                    >
                      <DeleteIcon sx={{ width: "17px" }} /> Delete
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
            })
          )}
          {/* Add Roommate Card */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              onClick={handleOpenAddModal}
              sx={{
                width: "100%",
                height: 275,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                cursor: "pointer",
                border: "2px dashed",
                borderColor: "grey.400",
                "&:hover": {
                  borderColor: "primary.main",
                  backgroundColor: "action.hover",
                },
                userSelect: "none",
              }}
            >
              <AddIcon sx={{ fontSize: 60, color: "text.secondary" }} />
            </Card>
          </Grid>

        </Grid>

        {/* Add Roommate Modal */}
        <Modal open={openAddModal} onClose={handleCloseAddModal}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 400,
              bgcolor: "background.paper",
              borderRadius: 2,
              boxShadow: 24,
              p: 4,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Add New Roommate
            </Typography>
            <TextField
              fullWidth
              label="Name"
              value={newRoommateName}
              onChange={(e) => setNewRoommateName(e.target.value)}
              autoFocus
              margin="normal"
            />
            <Box
              sx={{
                mt: 2,
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
              }}
            >
              <Button onClick={handleCloseAddModal} variant="outlined">
                Cancel
              </Button>
              <Button onClick={handleAddRoommate} variant="contained">
                Add
              </Button>
            </Box>
          </Box>
        </Modal>

        {/* Update Roommate Modal */}
        <Modal open={openUpdateModal} onClose={handleCloseUpdateModal}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 400,
              bgcolor: "background.paper",
              borderRadius: 2,
              boxShadow: 24,
              p: 4,
            }}
          >
            <Typography variant="h6" gutterBottom>
              Update Roommate
            </Typography>
            <TextField
              fullWidth
              label="Name"
              value={newRoommateName}
              onChange={(event) => setNewRoommateName(event.target.value)}
              autoFocus
              margin="normal"
            />
            <Box
              sx={{
                mt: 2,
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
              }}
            >
              <Button onClick={handleCloseUpdateModal} variant="outlined">
                Cancel
              </Button>
              <Button onClick={handleUpdateRoommate} variant="contained">
                Update
              </Button>
            </Box>
          </Box>
        </Modal>

        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mt: "40px",
          }}
        >
          <Button variant="contained" component={RouterLink} to={`/add`}>
            <AddIcon /> Expense
          </Button>
        </Box>
      </Container>
    </>
  );
}

export default HomePage;
