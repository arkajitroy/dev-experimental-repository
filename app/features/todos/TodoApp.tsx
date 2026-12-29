"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import styles from "./todo.module.css";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
};

type Filter = "all" | "active" | "completed";

const STORAGE_KEY = "dev-experimental-todos";

function isTodo(value: unknown): value is Todo {
  if (!value || typeof value !== "object") return false;

  const todo = value as Record<string, unknown>;
  return (
    typeof todo.id === "string" &&
    typeof todo.text === "string" &&
    typeof todo.completed === "boolean"
  );
}

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [hydrated, setHydrated] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedTodos = localStorage.getItem(STORAGE_KEY);
      if (savedTodos) {
        const parsedTodos: unknown = JSON.parse(savedTodos);
        if (Array.isArray(parsedTodos)) {
          setTodos(parsedTodos.filter(isTodo));
        }
      }
    } catch {
      // Ignore unavailable or invalid saved data and start with an empty list.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos, hydrated]);

  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((todo) => !todo.completed);
    if (filter === "completed") return todos.filter((todo) => todo.completed);
    return todos;
  }, [todos, filter]);

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;

  function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;

    setTodos((currentTodos) => [
      ...currentTodos,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        text: trimmedText,
        completed: false,
      },
    ]);
    setText("");
    inputRef.current?.focus();
  }

  function toggleTodo(id: string) {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  function deleteTodo(id: string) {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
  }

  function clearCompleted() {
    setTodos((currentTodos) => currentTodos.filter((todo) => !todo.completed));
  }

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="todo-heading">
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Make space for what matters</p>
            <h1 id="todo-heading">Today&apos;s tasks</h1>
          </div>
          <div className={styles.progress} aria-label={`${activeCount} tasks remaining`}>
            <strong>{activeCount}</strong>
            <span>remaining</span>
          </div>
        </header>

        <form className={styles.form} onSubmit={addTodo}>
          <label className={styles.inputWrap}>
            <span className="sr-only">New task</span>
            <input
              ref={inputRef}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="What needs to be done?"
              maxLength={120}
              autoComplete="off"
            />
          </label>
          <button type="submit" disabled={!text.trim()}>
            Add task
          </button>
        </form>

        <div className={styles.toolbar}>
          <div className={styles.filters} aria-label="Filter tasks">
            {(["all", "active", "completed"] as const).map((filterOption) => (
              <button
                key={filterOption}
                type="button"
                className={filter === filterOption ? styles.activeFilter : undefined}
                onClick={() => setFilter(filterOption)}
                aria-pressed={filter === filterOption}
              >
                {filterOption}
              </button>
            ))}
          </div>
          {completedCount > 0 && (
            <button type="button" className={styles.clearButton} onClick={clearCompleted}>
              Clear completed
            </button>
          )}
        </div>

        <div className={styles.listWrap}>
          {filteredTodos.length === 0 ? (
            <div className={styles.emptyState}>
              <span aria-hidden="true">✓</span>
              <p>{todos.length === 0 ? "Your list is clear" : `No ${filter} tasks`}</p>
              <small>
                {todos.length === 0
                  ? "Add a task to get your day moving."
                  : "Try choosing a different filter."}
              </small>
            </div>
          ) : (
            <ul className={styles.list}>
              {filteredTodos.map((todo) => (
                <li key={todo.id} className={todo.completed ? styles.completed : undefined}>
                  <button
                    type="button"
                    className={styles.check}
                    onClick={() => toggleTodo(todo.id)}
                    aria-label={
                      todo.completed
                        ? `Mark ${todo.text} as active`
                        : `Mark ${todo.text} as completed`
                    }
                    aria-pressed={todo.completed}
                  >
                    {todo.completed ? "✓" : ""}
                  </button>
                  <span className={styles.todoText}>{todo.text}</span>
                  <button
                    type="button"
                    className={styles.deleteButton}
                    onClick={() => deleteTodo(todo.id)}
                    aria-label={`Delete ${todo.text}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className={styles.footer}>
          <span>{activeCount} active</span>
          <span>{completedCount} completed</span>
        </footer>
      </section>
    </main>
  );
}
