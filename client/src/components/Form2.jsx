import { Link, useNavigate } from "react-router-dom";
import img22 from "../images/remove2.png";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import React, { useState } from "react";

const Form2 = () => {
  const [nom, SetNom] = useState("");
  const [prenom, SetPrenom] = useState("");
  const [identifiant, SetIdentifiant] = useState("");
  const [password, SetPassword] = useState("");
  const [fonction, SetFonction] = useState("");
  const navigate = useNavigate();

  const collectData = async () => {
    try {
      let response = await fetch("http://localhost:5000/register", {
      method: "post",
      body: JSON.stringify({ nom, prenom, identifiant, password, fonction }),
      headers: {
        "Content-Type": "application/json",
      },
    });
      if (response.status === 400) {
        alert("Ce compte existe déjà");
        return;
      }
      let result = await response.json();
    if (result && result.result === "no User found") {
      alert(
        "Création de compte échouée. Veuillez vérifier les informations fournies."
      );
    } else {
      alert("Compte créé avec succès !");
      navigate("/Form1");
      }
    } catch (e) {
      alert("Erreur lors de la création du compte.");
    }
  };

  const DEPARTEMENTS = [
    "Ressources Humaines",
    "Informatique",
    "Finances",
    "Communication",
    "Logistique",
    "Juridique",
    "Secrétaire Générale"
    
  ];

  return (
    <div className="min-h-screen flex flex-row bg-gradient-to-br from-blue-100 via-white to-blue-200">
      {/* Colonne gauche : logos + formulaire */}
      <div className="flex flex-col items-center gap-2 p-4 md:p-8">
        <img src={logos} alt="logo1" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
        <img src={logo2} alt="logo2" className="w-12 h-12 md:w-12 md:h-12 object-contain" />
      </div>

      {/* Contenu principal côte à côte */}
      <div className="mt-10 flex flex-col md:flex-row flex-1 justify-center items-stretch w-full px-2 md:px-0 gap-0 md:gap-0">
        {/* Formulaire de création de compte */}
        <div
          className="bg-white/90 rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none md:rounded-br-none p-6 md:p-12 w-full max-w-lg flex flex-col justify-center items-center min-h-[540px] md:h-auto"
          style={{
            boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.10)'
          }}
        >
          <h1 className="text-2xl md:text-3xl font-extrabold text-blue-700 mb-6 text-center">
            Créer un compte
          </h1>
          <form className="w-full flex flex-col gap-4">
              <input
              className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400"
                id="nom"
                name="nom"
                type="text"
              placeholder="Nom"
                value={nom}
                onChange={(e) => SetNom(e.target.value)}
              />
              <input
              className="w-full px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400"
              id="prenom"
              name="prenom"
                type="text"
              placeholder="Prénom"
                value={prenom}
                onChange={(e) => SetPrenom(e.target.value)}
              />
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
                id="password"
                name="password"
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
            <button
              onClick={collectData}
              type="button"
              className="w-full py-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold text-lg shadow-lg hover:scale-105 hover:from-blue-600 hover:to-blue-800 transition-all duration-300 mt-2"
            >
              Enregistrer
            </button>
          </form>
        </div>

        {/* Partie droite : illustration, message de bienvenue, bouton connexion */}
        <div
          className="relative flex flex-col justify-center items-center w-full max-w-lg bg-blue-50/80 rounded-b-3xl md:rounded-r-3xl md:rounded-bl-none p-6 md:p-12 overflow-hidden min-h-[540px] md:h-auto"
          style={{
            boxShadow: '5px 5px 5px rgba(0, 0, 0, 0.10)'
          }}
        >
          {/* Image de fond */}
          <img
            src={img22}
            alt="illustration"
            className="absolute inset-0 w-full h-full object-cover opacity-40 z-0 rounded-b-3xl md:rounded-r-3xl"
          />
          {/* Overlay pour lisibilité */}
          <div className="absolute inset-0 bg-white/10 z-10 rounded-b-3xl md:rounded-r-3xl" />
          {/* Contenu texte */}
          <div className="relative z-20 flex flex-col items-center">
            <h1 className="text-3xl font-extrabold text-blue-700 mb-2 text-center drop-shadow">
              Heureux de vous revoir !
            </h1>
            <p className="text-gray-700 text-center mb-6 text-base md:text-lg font-medium drop-shadow">
              Vous avez déjà un compte ?
            </p>
            <Link to={"/Form1"} className="w-full">
              <button className="w-full py-3 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold text-lg shadow-lg hover:scale-105 hover:from-blue-500 hover:to-blue-800 transition-all duration-300">
                Se connecter
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Form2;
