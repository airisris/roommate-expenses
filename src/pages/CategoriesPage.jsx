import { useState } from "react";
import { nanoid } from "nanoid";
import { Paper, TextField, Typography, Box, Button } from "@mui/material";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import { Edit, Delete } from "@mui/icons-material";
import IconButton from "@mui/material/IconButton";
import { toast } from "sonner";

// default categories (cannot delete )
const defaultCategories = [
  { id: "default1", label: "Rent" },
  { id: "default2", label: "Utilities" },
  { id: "default3", label: "Food & Groceries" },
  { id: "default4", label: "Supplies" },
  { id: "default5", label: "Entertainment" },
  { id: "default6", label: "Other" },
];

function CategoriesPage() {
  // load custom categories (if existing)
  const dataInLocalStorage = localStorage.getItem("customCategories");
  const [customCategories, setCustomCategories] = useState(() => {
    return dataInLocalStorage ? JSON.parse(dataInLocalStorage) : [];
  });

  // combine default and custom
  const allCategories = [...defaultCategories, ...customCategories];

  // set useState for label
  const [label, setLabel] = useState("");

  // add new custom category
  const handleAddNew = () => {
    // error checking
    if (label.trim() === "") {
      // trim whitespace at front/end of string
      toast.error("Please fill in the label");
      return;
    }
    // prevent duplicates
    const existsInAll = allCategories.some(
      //go through all elements in array, check if satisfies condition
      (cat) => cat.label.toLowerCase() === label.trim().toLowerCase() // lowercase for case sensitive checking
    );
    if (existsInAll) {
      ("Category with this label already exists");
      return;
    }
    // prepare new category
    const newCategory = {
      id: nanoid(),
      label: label.trim(),
    };
    //update category list in local storage
    const updatedCustomCategories = [...customCategories, newCategory];
    setCustomCategories(updatedCustomCategories);
    localStorage.setItem(
      "customCategories",
      JSON.stringify(updatedCustomCategories)
    );
    toast.success("New category has been added");
    setLabel("");
  };

  // update category label (custom only)
  const handleUpdate = (category) => {
    // if default, cannot edit
    if (defaultCategories.some((cat) => cat.id === category.id)) {
      toast.error("Default categories cannot be edited");
      return;
    }
    // prompt for new label input
    const newLabel = prompt("Please enter the new label", category.label);
    if (newLabel && newLabel.trim() !== "") {
      // check for duplicates
      const existsInAll = allCategories.some(
        (cat) =>
          cat.label.toLowerCase() === newLabel.trim().toLowerCase() &&
          cat.id !== category.id
      );
      if (existsInAll) {
        toast.error("Category with this label already exists");
        return;
      }
      // update category list in local storage
      const updatedCustomCategories = customCategories.map((cat) =>
        cat.id === category.id ? { ...cat, label: newLabel.trim() } : cat
      );
      setCustomCategories(updatedCustomCategories);
      localStorage.setItem(
        "customCategories",
        JSON.stringify(updatedCustomCategories)
      );
      toast.success("Category has been updated");
    }
  };

  // delete category (custom categories only)
  const handleDelete = (category) => {
    // check if custom category
    if (defaultCategories.some((cat) => cat.id === category.id)) {
      toast.error("Default categories cannot be deleted");
      return;
    }
    // confirm alert
    const confirmDelete = confirm(
      "Are you sure you want to remove this category?"
    );
    if (confirmDelete) {
      // remove category from category list, then update in local storage
      const updatedCustomCategories = customCategories.filter(
        (cat) => cat.id !== category.id
      );
      setCustomCategories(updatedCustomCategories);
      localStorage.setItem(
        "customCategories",
        JSON.stringify(updatedCustomCategories)
      );
      toast.success("Category has been deleted");
    }
  };

  return (
    <Container
      maxWidth="sm"
      sx={{ py: "40px", minHeight: "80vh", width: "100vw" }}
    >
      <Typography variant="h4">Manage Categories</Typography>

      <Paper elevation={3} sx={{ p: "20px", mt: "20px" }}>
        <Typography variant="h6">Add New Category</Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: "10px",
            mt: "20px",
          }}
        >
          <TextField
            fullWidth
            label="Category Name"
            variant="outlined"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
          <Button color="primary" variant="contained" onClick={handleAddNew}>
            Add
          </Button>
        </Box>
      </Paper>

      <Paper elevation={3} sx={{ p: "20px", mt: "20px" }}>
        <Typography variant="h6">
          Existing Categories ({allCategories.length})
        </Typography>
        <List sx={{ width: "100%" }}>
          {allCategories.map((category) => (
            <ListItem
              key={category.id}
              disableGutters
              divider
              secondaryAction={
                <Box sx={{ display: "flex", gap: "10px" }}>
                  <IconButton
                    onClick={() => handleUpdate(category)}
                    disabled={defaultCategories.some(
                      (cat) => cat.id === category.id
                    )}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    onClick={() => handleDelete(category)}
                    disabled={defaultCategories.some(
                      (cat) => cat.id === category.id
                    )}
                  >
                    <Delete />
                  </IconButton>
                </Box>
              }
            >
              <ListItemText primary={category.label} />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Container>
  );
}

export default CategoriesPage;
