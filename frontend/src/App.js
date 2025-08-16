import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Snackbar, Alert, Box
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

const api = "http://localhost:5000/users";

export default function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "" });
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });

  async function loadUsers() {
    const res = await axios.get(api);
    setUsers(res.data);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const handleOpen = (user = null) => {
    if (user) {
      setForm({ name: user.name, email: user.email });
      setEditing(user.id);
    } else {
      setForm({ name: "", email: "" });
      setEditing(null);
    }
    setOpen(true);
  };

  const handleClose = () => setOpen(false);

  const showToast = (message, severity = "info") => {
    setToast({ open: true, message, severity });
  };

  const handleSubmit = async () => {
    try {
      if (editing) {
        await axios.put(`${api}/${editing}`, form);
        showToast("Usuário atualizado com sucesso", "success");
      } else {
        await axios.post(api, form);
        showToast("Usuário criado com sucesso", "success");
      }
      handleClose();
      loadUsers();
    } catch (err) {
      showToast(err.response?.data?.error || "Erro desconhecido", "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${api}/${id}`);
      showToast("Usuário deletado", "success");
      loadUsers();
    } catch (err) {
      showToast("Erro ao deletar", "error");
    }
  };

  const columns = [
    { field: "name", headerName: "Nome", flex: 1 },
    { field: "email", headerName: "Email", flex: 1 },
    {
      field: "actions",
      headerName: "Ações",
      width: 200, // mais espaço para os botões
      renderCell: (params) => (
        <Box display="flex" gap={1}>
          <Button size="small" onClick={() => handleOpen(params.row)}>Editar</Button>
          <Button size="small" color="error" onClick={() => handleDelete(params.row.id)}>Excluir</Button>
        </Box>
      )
    }
  ];

  return (
    <Container style={{ marginTop: 20 }}>
      <h1>CRUD Usuários</h1>
      <Button variant="contained" onClick={() => handleOpen()} style={{ marginBottom: 10 }}>
        Adicionar Usuário
      </Button>

      <div style={{ height: 400, width: "100%" }}>
        <DataGrid
          rows={users}
          columns={columns}
          pageSize={5}
          rowsPerPageOptions={[5]}
          getRowId={(row) => row.id}
        />
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>{editing ? "Editar Usuário" : "Adicionar Usuário"}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Nome"
            fullWidth
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Email"
            fullWidth
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button variant="contained" onClick={handleSubmit}>{editing ? "Salvar" : "Adicionar"}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast({ ...toast, open: false })}
      >
        <Alert
          onClose={() => setToast({ ...toast, open: false })}
          severity={toast.severity}
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
