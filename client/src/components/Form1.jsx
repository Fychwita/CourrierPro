import { Link } from "react-router-dom";
import React from "react";
import { useNavigate } from "react-router-dom";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import email1 from "../images/email1.jpg";
import { DEPARTEMENTS } from "./departements";

const Form1 = () => {
  const [identifiant, SetIdentifiant] = React.useState("");
  const [password, SetPassword] = React.useState("");
  const [fonction, SetFonction] = React.useState("");
  const navigate = useNavigate();

  // État pour la réinitialisation du mot de passe
  const [showReset, setShowReset] = React.useState(false);
  const [resetIdentifiant, setResetIdentifiant] = React.useState("");
  const [resetPassword, setResetPassword] = React.useState("");
  const [resetConfirm, setResetConfirm] = React.useState("");
  const [resetLoading, setResetLoading] = React.useState(false);

  const handleLogin = async () => {
    let result = await fetch("http://localhost:5000/login", {
      method: "post",
      body: JSON.stringify({ identifiant, password, fonction }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    result = await result.json();
    if (!result || !result.fonction) {
      alert("Veuillez entrer les détails corrects.");
      return;
    }
    try {
      localStorage.setItem("user", JSON.stringify(result));
      console.log("User enregistré dans localStorage :", result);
    } catch (e) {
      
    }
    
    navigate("/Table2");
  };

  

  return (
    <div className="min-h-screen flex flex-row bg-gradient-to-br from-blue-100 via-white to-blue-200">
      {/* Logos en haut à gauche */}
      <div className="flex flex-col items-center gap-2 p-4 md:p-8">
        <img src={logos} alt="logo1" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
        <img src={logo2} alt="logo2" className="w-12 h-12 md:w-12 md:h-12 object-contain" />
      </div>

      {/* Contenu principal côte à côte */}
      <div className="mt-20 flex flex-col md:flex-row flex-1 justify-center items-stretch w-full px-2 md:px-0 gap-0 md:gap-0">
        
        {/* Formulaire */}
        <div
          className=" bg-white/90 rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none md:rounded-br-none p-6 md:p-12 w-full max-w-lg flex flex-col justify-center items-center h-[506px]"
          style={{
            boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.10)' // ombre en bas seulement
          }}
        >
          <h1 className="text-2xl md:text-3xl font-extrabold text-blue-700 mb-6 text-center">
            Connectez-vous
          </h1>
          <form className="w-full flex flex-col gap-4">
            <input
              className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400"
              id="identifiant"
              name="identifiant"
              type="text"
              placeholder="Identifiant"
              value={identifiant}
              onChange={(e) => SetIdentifiant(e.target.value)}
            />
            <input
              className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400"
              name="password"
              id="password"
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => SetPassword(e.target.value)}
            />
            {/* Champ département (anciennement Fonction) */}
            <label htmlFor="fonction" className="font-semibold text-blue-700">Département</label>
            <select
              id="fonction"
              name="fonction"
              className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400"
              value={fonction}
              onChange={(e) => SetFonction(e.target.value)}
              required
            >
              <option value="">Choisir un département</option>
              {DEPARTEMENTS.map(dep => (
                <option key={dep} value={dep}>{dep}</option>
              ))}
            </select>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowReset(true)}
                className="text-blue-500 text-sm hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>
            <button
              onClick={handleLogin}
              type="button"
              className="w-full py-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold text-lg shadow-lg hover:scale-105 hover:from-blue-600 hover:to-blue-800 transition-all duration-300"
            >
              Se connecter
            </button>
          </form>
        </div>

        {/* Partie droite bienvenue */}
        <div
          className="relative flex flex-col justify-center items-center w-full max-w-lg bg-blue-50/80 rounded-b-3xl md:rounded-r-3xl md:rounded-bl-none p-6 md:p-12 overflow-hidden h-[506px]"
          style={{
            boxShadow: '5px 5px 5px rgba(0, 0, 0, 0.10)' // ombre droite et bas
          }}
        >
          {/* Image de fond */}
          <img
            src={email1}
            alt="illustration"
            className="absolute inset-0 w-full h-full object-cover opacity-40 z-0 rounded-b-3xl md:rounded-r-3xl"
          />
          {/* Overlay pour lisibilité */}
          <div className="absolute inset-0 bg-white/10 z-10 rounded-b-3xl md:rounded-r-3xl" />
          
          {/* Contenu texte */}
          <div className="relative z-20 flex flex-col items-center">
            <h1 className="text-3xl font-extrabold text-blue-700 mb-2 text-center drop-shadow">
              Bienvenue !
            </h1>
            <p className="text-gray-700 text-center mb-6 text-base md:text-lg font-medium drop-shadow">
              Créer un compte et gérer vos courriers
            </p>
            <Link to={"/Form2"} className="w-full">
              <button className="w-full py-3 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold text-lg shadow-lg hover:scale-105 hover:from-blue-500 hover:to-blue-800 transition-all duration-300">
                Créer un compte
              </button>
            </Link>
          </div>
        </div>
      </div>
      {showReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-xl font-extrabold text-blue-700 mb-4 text-center">Réinitialiser le mot de passe</h2>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-blue-700">Identifiant</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80"
                  value={resetIdentifiant}
                  onChange={(e) => setResetIdentifiant(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-blue-700">Nouveau mot de passe</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-blue-700">Réécrire le mot de passe</label>
                <input
                  type="password"
                  className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80"
                  value={resetConfirm}
                  onChange={(e) => setResetConfirm(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  className="px-4 py-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300"
                  onClick={() => { setShowReset(false); setResetIdentifiant(""); setResetPassword(""); setResetConfirm(""); }}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={resetLoading}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold shadow hover:from-blue-600 hover:to-blue-800 disabled:opacity-60"
                  onClick={async () => {
                    if (!resetIdentifiant || !resetPassword || !resetConfirm) {
                      alert("Veuillez remplir tous les champs.");
                      return;
                    }
                    if (resetPassword !== resetConfirm) {
                      alert("Les mots de passe ne correspondent pas.");
                      return;
                    }
                    if (resetPassword.length < 4) {
                      alert("Le mot de passe doit contenir au moins 4 caractères.");
                      return;
                    }
                    try {
                      setResetLoading(true);
                      const resp = await fetch("http://localhost:5000/reset-password", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ identifiant: resetIdentifiant, newPassword: resetPassword })
                      });
                      if (!resp.ok) {
                        const data = await resp.json().catch(() => ({}));
                        alert(data.message || "Échec de la réinitialisation.");
                        setResetLoading(false);
                        return;
                      }
                      alert("Mot de passe réinitialisé avec succès.");
                      setShowReset(false);
                      setResetIdentifiant("");
                      setResetPassword("");
                      setResetConfirm("");
                    } catch (e) {
                      alert("Erreur réseau");
                    } finally {
                      setResetLoading(false);
                    }
                  }}
                >
                  {resetLoading ? "Veuillez patienter..." : "Réinitialiser"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Form1;
