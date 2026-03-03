import { useEffect, useState } from "react";

const emptyProject = {
  name: "",
  description: "",
  memberIds: []
};

export default function ProjectModal({ isOpen, initialProject, users, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyProject);

  useEffect(() => {
    if (initialProject) {
      setForm({
        name: initialProject.name,
        description: initialProject.description,
        memberIds: initialProject.members || []
      });
      return;
    }

    setForm(emptyProject);
  }, [initialProject, isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previousForm) => ({
      ...previousForm,
      [name]: value
    }));
  };

  const handleMemberToggle = (userId) => {
    setForm((previousForm) => {
      const exists = previousForm.memberIds.includes(userId);

      return {
        ...previousForm,
        memberIds: exists
          ? previousForm.memberIds.filter((id) => id !== userId)
          : [...previousForm.memberIds, userId]
      };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="modal__header">
          <h3>{initialProject ? "Edit project" : "Create project"}</h3>
          <button className="button button-ghost" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Project name</span>
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              name="description"
              rows="4"
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>

          <div className="field">
            <span>Members</span>
            <div className="checkbox-list">
              {users.map((user) => (
                <label key={user.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={form.memberIds.includes(user.id)}
                    onChange={() => handleMemberToggle(user.id)}
                  />
                  <span>
                    {user.name} <small>{user.role}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="modal__actions">
            <button className="button button-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-primary" type="submit">
              {initialProject ? "Save project" : "Create project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
