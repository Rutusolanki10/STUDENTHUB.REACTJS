import React, { useState, useEffect, useMemo } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { db, auth } from "./firebase";
import { useAuth } from "./AuthContext";
import { Priority, Status } from "./types";
import { TaskCard, LoadingSpinner, EmptyState } from "./TaskComponents";
import {
  LogOut,
  Plus,
  Search,
  LayoutDashboard,
  CheckCircle2,
  Clock,
  Zap,
  X,
  ChevronDown,
} from "lucide-react";

export const Dashboard = () => {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // FORM STATE (UNCHANGED)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: Priority.MEDIUM,
    dueDate: new Date().toISOString().split("T")[0],
  });

  // FETCH DATA (UNCHANGED)
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "tasks"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setTasks(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // STATS (UNCHANGED LOGIC)
  const stats = useMemo(() => {
    return {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === Status.COMPLETED).length,
      pending: tasks.filter((t) => t.status === Status.PENDING).length,
      highPriority: tasks.filter((t) => t.priority === Priority.HIGH).length,
    };
  }, [tasks]);

  // FILTER (UNCHANGED)
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All"
        ? true
        : filter === "Active"
        ? task.status === Status.PENDING
        : filter === "Passed"
        ? task.status === Status.COMPLETED
        : filter === "Top"
        ? task.priority === Priority.HIGH
        : true;

    return matchesSearch && matchesFilter;
  });

  // CRUD (UNCHANGED)
  const openModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
      });
    } else {
      setEditingTask(null);
      setFormData({
        title: "",
        description: "",
        priority: Priority.MEDIUM,
        dueDate: new Date().toISOString().split("T")[0],
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    const payload = {
      ...formData,
      userId: user.uid,
      status: editingTask ? editingTask.status : Status.PENDING,
      updatedAt: Date.now(),
    };

    if (editingTask) {
      await updateDoc(doc(db, "tasks", editingTask.id), payload);
    } else {
      await addDoc(collection(db, "tasks"), {
        ...payload,
        createdAt: Date.now(),
      });
    }

    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this student record?")) {
      await deleteDoc(doc(db, "tasks", id));
    }
  };

  // UI
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 h-full w-20 md:w-64 bg-white border-r flex flex-col items-center py-8">
        

       
      <div>
        <p className="font-black text-2xl text-indigo-800 opacity-80 tracking-[0.3em] text
        -center">
STUDENTHUB
</p>

      </div>
        
      </aside>

      {/* MAIN */}
      <main className="pl-20 md:pl-64 pt-8">
        <div className="max-w-6xl mx-auto px-6">
          {/* HEADER */}
          <div className="flex justify-between mb-10">
            <div>
              <h1 className="text-3xl font-black">
                Welcome, {user?.displayName}
              </h1>
              <p className="text-slate-500">
                Manage student records efficiently
              </p>
            </div>
            <button
              onClick={() => openModal()}
              className="bg-indigo-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2"
            >
              <Plus /> Add Student
            </button>
          </div>

          {/* STATS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-white p-6 rounded-3xl shadow">
              <LayoutDashboard className="text-indigo-600 mb-3" />
              <h2 className="text-2xl font-black">{stats.total}</h2>
              <p className="text-slate-400">Total Students</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow">
              <Clock className="text-amber-500 mb-3" />
              <h2 className="text-2xl font-black">{stats.pending}</h2>
              <p className="text-slate-400">Active Students</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow">
              <CheckCircle2 className="text-emerald-500 mb-3" />
              <h2 className="text-2xl font-black">{stats.completed}</h2>
              <p className="text-slate-400">Passed Students</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow">
              <Zap className="text-rose-500 mb-3" />
              <h2 className="text-2xl font-black">{stats.highPriority}</h2>
              <p className="text-slate-400">Top Performers</p>
            </div>
          </div>

          {/* SEARCH & FILTER */}
          <div className="flex gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full pl-12 py-3 rounded-2xl border"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {["All", "Active", "Passed", "Top"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-5 py-3 rounded-2xl font-bold ${
                  filter === f
                    ? "bg-slate-800 text-white"
                    : "bg-white text-slate-500 border"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* LIST */}
          {loading ? (
            <LoadingSpinner />
          ) : filteredTasks.length ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={openModal}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <EmptyState message="No students found" />
          )}
        </div>
      </main>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white w-full max-w-xl rounded-3xl p-8">
            <div className="flex justify-between mb-6">
              <h2 className="text-xl font-black">
                {editingTask ? "Edit Student" : "Add Student"}
              </h2>
              <button onClick={() => setIsModalOpen(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                className="w-full p-3 rounded-xl border"
                placeholder="Student Name"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />

              <textarea
                className="w-full p-3 rounded-xl border"
                placeholder="Course / Department"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              <select
                className="w-full p-3 rounded-xl border"
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
              >
                <option value={Priority.LOW}>Low Performance</option>
                <option value={Priority.MEDIUM}>Average Performance</option>
                <option value={Priority.HIGH}>Top Performance</option>
              </select>

              <input
                type="date"
                className="w-full p-3 rounded-xl border"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
              />

              <button className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold">
                Save Student
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
