import React, { useState } from "react";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";

const Affecter = ({ open, onClose, onAffect, departements, loading }) => {
  const [selectedDepartement, setSelectedDepartement] = useState("");
  const [selectedAnnotation, setSelectedAnnotation] = useState("");
  // Récupère le département courant pour éviter l'auto-affectation
  let currentDepartement = "";
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    currentDepartement = user?.fonction || "";
  } catch (_) {}

  const ANNOTATIONS = [
    "Venir m'en parler",
    "Suite à donner",
    "Pour attributions",
    "Observations/Avis",
    "Exploitation",
    "Information",
    "Projet de lettre à rédiger",
    "Noter et classer",
    "Pour élèment de réponse",
    "Pour suivi",
    "Urgence signalée"
  ];

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedDepartement && selectedAnnotation) {
      onAffect(selectedDepartement, selectedAnnotation);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{background: 'linear-gradient(to bottom right, #dbeafe, #fff, #bfdbfe)'}}>
      <form
        className="bg-white/90 rounded-3xl shadow-2xl p-6 md:p-8 w-full max-w-md flex flex-col gap-6 relative border border-blue-100"
        onSubmit={handleSubmit}
      >
        
        <h2 className="text-2xl font-extrabold text-blue-700 text-center mb-2">Affecter à un département</h2>
        <select
          className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 shadow"
          value={selectedDepartement}
          onChange={e => setSelectedDepartement(e.target.value)}
        >
          <option value="">Choisir un département</option>
          {departements.map(dep => (
            <option key={dep} value={dep} disabled={dep === currentDepartement}>
              {dep}
              {dep === currentDepartement ? " (courant)" : ""}
            </option>
          ))}
        </select>
        {/* Ajout du menu déroulant Annotation */}
        
        <select
          className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 shadow"
          value={selectedAnnotation}
          onChange={e => setSelectedAnnotation(e.target.value)}
        >
          <option value="">Choisir une annotation</option>
          {ANNOTATIONS.map(ann => (
            <option key={ann} value={ann}>{ann}</option>
          ))}
        </select>
        <div className="flex gap-2 mt-2">
          <button
            type="button"
            className="flex-1 py-3 rounded-full bg-gray-200 hover:bg-gray-400 text-gray-700 font-semibold shadow"
            onClick={onClose}
            disabled={loading}
          >
            Annuler
          </button>
          <button
            type="submit"
            className="flex-1 py-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold shadow hover:from-blue-600 hover:to-blue-800"
            disabled={!selectedDepartement || selectedDepartement === currentDepartement || !selectedAnnotation || loading}
          >
            {loading ? "Affectation..." : "Valider"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Affecter; 