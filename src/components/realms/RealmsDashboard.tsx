import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Button,
  Table,
  Alert,
  Spinner,
  Modal,
  Form,
  Card,
  Badge,
} from "react-bootstrap";
import { Realm, RealmsResponse, RealmUser } from "./RealmTypes";

const RealmsDashboard: React.FC = () => {
  const [realms, setRealms] = useState<Realm[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showUpdateRealmUserModal, setShowUpdateRealmUserModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    description: "",
  });

  const [updateForm, setUpdateForm] = useState<Realm>({
    id: "",
    name: "",
    description: "",
    users: [],
  });

  const [updateRealmUserForm, setUpdateRealmUserForm] = useState<RealmUser>({
    id: "",
    username: "",
    email: "",
    roles: "",
  });

  useEffect(() => {
    fetchRealms();
  }, []);

  const fetchRealms = async () => {
    try {
      axios.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${localStorage.getItem("accessToken")}`;
      const response = await axios.get<RealmsResponse>(
        "http://localhost:2000/realms/dashboard"
      );
      setRealms(response.data.realms);
      console.log(response)
      setError("");
    } catch (err) {
      setError("Failed to fetch realms");
      console.error("Error fetching realms:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRealm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:2000/realms", createForm);
      setCreateForm({ name: "", description: "" });
      setShowCreateModal(false);
      fetchRealms();
    } catch (err: any) {
      setError("Failed to create realm. Please try again.");
      console.error("Error creating realm:", err);
    }
  };

  const handleUpdateRealm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:2000/realms/${updateForm.id}`,
        updateForm
      );
      setShowUpdateModal(false);
      fetchRealms();
    } catch (err: any) {
      setError("Failed to update realm. Please try again.");
      console.error("Error updating realm:", err);
    }
  };
   const handleUpdateRealmUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:2000/realms/users/${updateRealmUserForm.id}`,
        updateRealmUserForm
      );
      setShowUpdateRealmUserModal(false);
      fetchRealms();
    } catch (err: any) {
      setError("Failed to update realm. Please try again.");
      console.error("Error updating realm:", err);
    }
  };

  const handleDeleteRealm = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this realm?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:2000/realms/${id}`);
      fetchRealms();
    } catch (err: any) {
      setError("Failed to delete realm. Please try again.");
      console.error("Error deleting realm:", err);
    }
  };
  const handleDeleteRealmUser =async(id:string)=>{
    if (!window.confirm("Are you sure you want to delete this realm user?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:2000/realms/users/${id}`);
      fetchRealms();
    } catch (err: any) {
      setError("Failed to delete realm user. Please try again.");
      console.error("Error deleting realm user:", err);
    }
  }
  const openUpdateModal = (realm: Realm) => {
    setUpdateForm(realm);
    setShowUpdateModal(true);
  };
  const openUpdateRealmUserModal = (user: RealmUser) => {
    setUpdateRealmUserForm(user);
    setShowUpdateRealmUserModal(true);
  };
  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <>
      <h1 className="mb-4">Realms Management</h1>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      <div className="d-flex justify-content-end mb-4">
        <Button variant="primary" onClick={() => setShowCreateModal(true)}>
          Add Realm
        </Button>
      </div>

      <Table striped bordered hover responsive className="mb-5">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {realms.map((realm) => (
            <tr key={realm.id}>
              <td>{realm.id}</td>
              <td>
                <strong>{realm.name}</strong>
                <Badge bg="secondary" className="ms-2">
                  {realm.users.length} users
                </Badge>
              </td>
              <td>{realm.description || "-"}</td>
              <td>
                <Button
                  variant="warning"
                  size="sm"
                  className="me-2"
                  onClick={() => openUpdateModal(realm)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteRealm(realm.id)}
                >
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h2 className="mb-4">Realm Users</h2>

      {realms.map((realm) => (
        <Card key={realm.id} className="mb-4 shadow-sm">
          <Card.Header className="bg-light">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0">
                  {realm.name}
                  <small className="text-muted ms-2">(ID: {realm.id})</small>
                </h5>
              </div>
              <Badge bg="info">{realm.users.length} users</Badge>
            </div>
          </Card.Header>
          <Card.Body>
            {realm.description && (
              <p className="text-muted mb-3">{realm.description}</p>
            )}

            <Table bordered hover size="sm">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Roles</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {realm.users.length > 0 ? (
                  realm.users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      
                      <td>
                        <Badge bg="secondary">{user.roles}</Badge>
                      </td>
                      <td>
                        <Button
                  variant="warning"
                  size="sm"
                  className="me-2"
                  onClick={() => openUpdateRealmUserModal(user)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteRealmUser(user.id)}
                >
                  Delete
                </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-3">
                      No users in this realm
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      ))}

      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create Realm</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateRealm}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={createForm.name}
                onChange={(e) =>
                  setCreateForm({ ...createForm, name: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={createForm.description}
                onChange={(e) =>
                  setCreateForm({ ...createForm, description: e.target.value })
                }
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Realm
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Update Realm</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdateRealm}>
          <Modal.Body>
            <input type="hidden" value={updateForm.id} />

            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={updateForm.name}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, name: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={updateForm.description}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, description: e.target.value })
                }
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowUpdateModal(false)}
            >
              Cancel
            </Button>
            <Button variant="warning" type="submit">
              Save Changes
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
            <Modal show={showUpdateRealmUserModal} onHide={() => setShowUpdateRealmUserModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Update Realm User</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdateRealmUser}>
          <Modal.Body>
            <input type="hidden" value={updateForm.id} />

            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                type="text"
                value={updateRealmUserForm.username}
                onChange={(e) =>
                  setUpdateRealmUserForm({ ...updateRealmUserForm, username: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={updateRealmUserForm.email}
                onChange={(e) =>
                  setUpdateRealmUserForm({ ...updateRealmUserForm, email: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Roles</Form.Label>
              <Form.Control
                type="text"
                value={updateRealmUserForm.roles}
                onChange={(e) =>
                  setUpdateRealmUserForm({ ...updateRealmUserForm, roles: e.target.value })
                }
                required
              />
            </Form.Group>
            
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowUpdateModal(false)}
            >
              Cancel
            </Button>
            <Button variant="warning" type="submit">
              Save Changes
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default RealmsDashboard;
