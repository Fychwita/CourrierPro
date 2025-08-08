
// import { Link } from "react-router-dom";
// import React, { useEffect, useState } from "react";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import {
//   faDownload,
//   faEdit,
//   faTrashAlt,
//   faAdd,
//   faRemove,
//   faBell,
// } from "@fortawesome/free-solid-svg-icons";

// // Ajoutez ces lignes pour importer Worker et Viewer
// import { Worker, Viewer } from "@react-pdf-viewer/core";
// import "@react-pdf-viewer/core/lib/styles/index.css";
// import "@react-pdf-viewer/default-layout/lib/styles/index.css";


// import logos from "../images/logo1.png";
// import logo2 from "../images/logo2.png";

// const Table2 = () => {
//   const [products1, setProducts1] = useState([]);
//   const [selectedPdf, setSelectedPdf] = useState(null);


//   const viewPdf = async (product1Id) => {
//     try {
//       const response = await fetch(
//         `http://localhost:5000/products1/${product1Id}/pdf`
//       );
//       if (!response.ok) {
//         throw new Error("Failed to fetch PDF");
//       }
//       const blob = await response.blob();
//       const url = window.URL.createObjectURL(
//         new Blob([blob], { type: "application/pdf" })
//       );
//       const pdfWindow = window.open();
//       pdfWindow.location.href = url;
//     } catch (error) {
//       console.error("Error fetching PDF:", error);
//     }
//   };

//   useEffect(() => {
//     getProduct1();
//   }, []);

//   const getProduct1 = async () => {
//     let result = await fetch("http://localhost:5000/products1");
//     result = await result.json();
//     setProducts1(result);
//   };

//   console.warn(products1);
// // ----------------delete
// const deleteProduct1 = async (id) => {
//   try {
//     let result = await fetch(`http://localhost:5000/product1/${id}`, {
//       method: "Delete",
//     });

//     if (result.ok) {
//       getProduct1();
//     } else {
//       console.error("Failed to delete product.");
//     }
//   } catch (error) {
//     console.error("An error occurred while deleting the product:", error);
//   }
// };
//   // search
//   const searchHandle = async (event) => {
//     let key = event.target.value;
//     if (key) {
//       let result = await fetch(`http://localhost:5000/search1/${key}`);
//       result = await result.json();
//       if (result) {
//         setProducts1(result);
//       }
//     } else {
//       getProduct1();
//     }
//   };
// // *******************
// // affectation
// const getProduct2 = async () => {
//   try {
//     let response = await fetch("http://localhost:5000/table2");
//     let data = await response.json();
//     setProducts1(data);
//   } catch (error) {
//     console.error(
//       "Erreur lors de la récupération des produits de Table2:",
//       error
//     );
//   }
// };

// // Appel lors du chargement du composant
// useEffect(() => {
//   getProduct2();
// }, []);

// // ********************

//   return (
//     <div className="table1">
//       <div className="transparentTable">
//         <div className="containerTable">
//           <div className="table1-home">
//             <div className="sidebar">
//               <div className="logotable">
//                 <div className="logo11">
//                   <img src={logos} alt="Logo" />
//                   <div>
//                     <img src={logo2} alt="Logo" />
//                   </div>
//                 </div>
//               </div>
//               <div className="lien">
//                 <a href="/" className="lien1">
//                   RESSOURCES HUMAINES
//                 </a>
//                 <Link to={"/Boite"} className="lien2">
//                   BOITE DE RECEPTION
//                 </Link>
//               </div>
//             </div>
//             <div className="table11">
//               <div className="btns">
//                 <div>
//                   <input
//                     className="shadow p-2 "
//                     id="search"
//                     name="search"
//                     type="search"
//                     placeholder="Rechercher"
//                     onChange={searchHandle}
//                   />
//                 </div>
//                 <div>
//                   <button className="notif">
//                     <FontAwesomeIcon icon={faBell} />
//                   </button>
//                   <Link to={"/Ajout1"}>
//                     <button className="ajouter">
//                       <FontAwesomeIcon icon={faAdd} />
//                     </button>
//                   </Link>
//                   <Link to={"/Form1"}>
//                     <button className="deconnexion">Déconnexion</button>
//                   </Link>
//                 </div>
//               </div>
//               <div className="table-responsive m-2">
//                 <table className="table table-scroll">
//                   <thead>
//                     <tr className="rounded-top">
//                       <th className="p-3">Référence</th>
//                       <th>Objet</th>
//                       <th>Contenu</th>
//                       <th>Date de réception</th>
//                       <th>Date d'ajout</th>
//                       <th>Expéditeur</th>
//                       {/* <th>Nature</th> */}
//                       <th>Modification</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {products1.length > 0 ? (
//                       products1.map((item) => (
//                         <tr key={item._id}>
//                           <td>{item.reference}</td>
//                           <td>{item.objet}</td>
//                           <td>
//                             {item.fichier &&
//                             item.fichier.contentType === "application/pdf" ? (
//                               <button
//                                 className="btn btn-sm btn-outline-primary"
//                                 onClick={() => viewPdf(item._id)}
//                               >
//                                 Télécharger
//                               </button>
//                             ) : (
//                               "Non disponible"
//                             )}
//                           </td>
//                           <td>{item.dateDeReception}</td>
//                           <td>{item.dateDajout}</td>
//                           <td>{item.ExpedDest}</td>
//                           <td className="tdLink">
//                             <FontAwesomeIcon
//                               className="icon"
//                               icon={faTrashAlt}
//                               onClick={() => deleteProduct1(item._id)}
//                             />
//                             <Link to={`/Edite1/${item._id}`}>
//                               <FontAwesomeIcon className="icon" icon={faEdit} />
//                             </Link>

//                             <Link to={`/share/${item._id}`}>
//                               <button
//                                 type="button"
//                                 className="btn btn-sm btn-outline-primary"
//                               >
//                                 Affecter
//                               </button>
//                             </Link>
//                           </td>
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td colSpan="8">Aucun produit trouvé</td>
//                       </tr>
//                     )}
//                   </tbody>
//                   {/* *******************************************modif 10/11/2024 */}
//                   {/* <tbody>
//                     {products1.length > 0 ? (
//                       products1.map((item) => (
//                         <tr key={item._id}>
//                           <td>{item.reference}</td>
//                           <td>{item.objet}</td>
//                           <td>
//                             {item.fichier &&
//                             item.fichier.contentType === "application/pdf" ? (
//                               <button
//                                 className="btn btn-sm btn-outline-primary"
//                                 onClick={() => viewPdf(item._id)}
//                               >
//                                 Télécharger
//                               </button>
//                             ) : (
//                               "Non disponible"
//                             )}
//                           </td>
//                           <td>{item.dateDeReception}</td>
//                           <td>{item.dateDajout}</td>
//                           <td>{item.ExpedDest}</td>
//                           <td className="tdLink">
//                             <FontAwesomeIcon
//                               className="icon"
//                               icon={faTrashAlt}
//                               onClick={() => deleteProduct1(item._id)}
//                             />
//                             <Link to={`/Edite1/${item._id}`}>
//                               <FontAwesomeIcon className="icon" icon={faEdit} />
//                             </Link>
//                           </td>
//                         </tr>
//                       ))
//                     ) : (
//                       <tr>
//                         <td colSpan="8">Aucun produit trouvé</td>
//                       </tr>
//                     )}
//                   </tbody> */}
//                 </table>
//               </div>

//               {selectedPdf && (
//                 <div style={{ height: "500px" }}>
//                   <Worker workerUrl="pdf.worker.min.js">
//                     <Viewer fileUrl={selectedPdf} />
//                   </Worker>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
// export default Table2;


// modification 11/11/2024

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faEdit,
  faTrashAlt,
  faAdd,
  faBell,
  faShareAlt,
  faUser,
  faInbox,
  faHistory
} from "@fortawesome/free-solid-svg-icons";
import Affecter from "./Affecter";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import { faShareSquare } from "@fortawesome/free-regular-svg-icons";

const DEPARTEMENTS = [
  "Ressources Humaines",
  "Informatique",
  "Finances",
  "Communication",
  "Logistique",
  "Juridique",
  "Secrétaire Générale"
];

const Table2 = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAffectModal, setShowAffectModal] = useState(false);
  const [affectProductId, setAffectProductId] = useState(null);
  const [loadingAffect, setLoadingAffect] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    getProducts();
    fetchNotifCount();
  }, []);

  let user = null;
  let userDepartement = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
    userDepartement = user && user.fonction ? user.fonction : null;
  } catch (e) {
    userDepartement = null;
    alert("Erreur d'accès au localStorage : " + e.message);
  }

  console.log('userDepartement:', userDepartement);

  if (!userDepartement) {
    alert("Impossible de trouver le département de l'utilisateur ! user = " + JSON.stringify(user));
    // return <Navigate to="/Form1" replace />;
  }

  const fetchNotifCount = async () => {
    try {
      const response = await fetch(`http://localhost:5000/notifications?departement=${encodeURIComponent(userDepartement)}`);
      const data = await response.json();
      setNotifCount(data.count || 0);
    } catch (error) {
      setNotifCount(0);
    }
  };

  const getProducts = async () => {
    let result = await fetch(`http://localhost:5000/products?departement=${encodeURIComponent(userDepartement)}`);
    result = await result.json();
    if (Array.isArray(result)) {
      // Trie par dateDajout décroissante si dispo, sinon par _id
      result.sort((a, b) => {
        if (a.dateDajout && b.dateDajout) {
          const dateA = new Date(a.dateDajout);
          const dateB = new Date(b.dateDajout);
          if (dateB - dateA !== 0) return dateB - dateA;
          // Si même date, trier par _id décroissant (plus récent en haut)
          return b._id.localeCompare(a._id);
        }
        // fallback : trie par _id (MongoDB ObjectId, plus récent > plus grand)
        return b._id.localeCompare(a._id);
      });
      setProducts(result);
      console.log('Produits filtrés Table2:', result);
    } else {
      setProducts([]);
    }
  };

  const searchHandle = async (event) => {
    let key = event.target.value;
    if (key) {
      let result = await fetch(`http://localhost:5000/search/${key}?departement=${encodeURIComponent(userDepartement)}`);
      result = await result.json();
      let filtered = Array.isArray(result) ? result : [];
      
      // Trie par dateDajout décroissante
      filtered.sort((a, b) => {
        if (a.dateDajout && b.dateDajout) {
          const dateA = new Date(a.dateDajout);
          const dateB = new Date(b.dateDajout);
          if (dateB - dateA !== 0) return dateB - dateA;
          // Si même date, trier par _id décroissant (plus récent en haut)
          return b._id.localeCompare(a._id);
        }
        return b._id.localeCompare(a._id);
      });
      setProducts(filtered);
      console.log('Produits filtrés recherche Table2:', filtered);
    } else {
      getProducts();
    }
  };

  const deleteProduct = async (id) => {
    try {
      let result = await fetch(`http://localhost:5000/product/${id}`, {
        method: "DELETE",
      });
      if (result.ok) {
        getProducts();
      } else {
        console.error("Failed to delete product.");
      }
    } catch (error) {
      console.error("An error occurred while deleting the product:", error);
    }
  };

  const viewPdf = async (productId, filename = "") => {
    try {
      const response = await fetch(
        `http://localhost:5000/products/${productId}/pdf`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/pdf",
          },
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch PDF: ${response.statusText}`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `document_${productId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error fetching PDF:", error);
    }
  };

  const handleAffect = async (departement, annotation) => {
    setLoadingAffect(true);
    try {
      const response = await fetch(`http://localhost:5000/transfer/${affectProductId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ departement, annotation }),
      });
      if (response.ok) {
        alert("Produit affecté avec succès !");
        setShowAffectModal(false);
        setAffectProductId(null);
        getProducts();
      } else {
        alert("Erreur lors du transfert du produit");
      }
    } catch (error) {
      console.error("Erreur lors de l'affectation :", error);
    } finally {
      setLoadingAffect(false);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
    } catch (e) {
      // localStorage inaccessible, on ignore
    }
    navigate("/Form1", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white/90 shadow-lg flex flex-col items-center md:items-start p-4 gap-0 md:gap-8 md:rounded-r-3xl z-10">
        {/* Logos alignés verticalement au niveau de la barre de recherche */}
        <div className="flex flex-col items-center gap-2 pt-0 pb-4 md:pt-0 md:pb-8">
          <img src={logos} alt="logo1" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
          <img src={logo2} alt="logo2" className="w-12 h-12 md:w-12 md:h-12 object-contain" />
                  </div>
        {/* Liens de navigation style Boite */}
        <nav className="flex flex-col gap-2 w-auto md:w-full mt-4 md:mt-8 items-center md:items-start">
          <a
            href="/Table2"
            className={`block font-bold text-base text-center mb-2 uppercase px-4 py-2 rounded-full transition-all duration-300 shadow-sm w-full md:w-52
              ${["/Table2", "/"].includes(location.pathname)
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : "text-blue-700 hover:bg-blue-50 hover:scale-105"}
            `}
          >
            <span className="inline-flex items-center gap-2 justify-center w-full">
              <FontAwesomeIcon icon={faUser} className="text-blue-400" />
            {userDepartement}
            </span>
          </a>
          <Link
            to="/Boite"
            className={`block font-bold text-base text-center px-4 py-2 rounded-full transition-all duration-300 shadow-sm w-full md:w-52
              text-blue-700 hover:bg-blue-50 hover:scale-105
              ${location.pathname === "/Boite"
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : ""}
            `}
          >
            <span className="inline-flex items-center gap-2 justify-center w-full">
              <FontAwesomeIcon icon={faInbox} className="text-blue-400" />
            BOITE DE RECEPTION
            </span>
          </Link>
          <Link
            to="/Historique"
            className={`block font-bold text-base text-center px-4 py-2 rounded-full transition-all duration-300 shadow-sm w-full md:w-52
              text-blue-700 hover:bg-blue-50 hover:scale-105
              ${location.pathname === "/Historique"
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : ""}
            `}
          >
            <span className="inline-flex items-center gap-2 justify-center w-full">
              <FontAwesomeIcon icon={faHistory} className="text-blue-400" />
              HISTORIQUE
            </span>
          </Link>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col p-4 md:p-8">
        {/* Header & actions */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                  <input
            className="w-full md:w-72 px-4 py-2 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400 shadow"
            id="search"
            name="search"
            type="search"
            placeholder="Rechercher par référence, objet, nom, département, date..."
            onChange={searchHandle}
          />
          <div className="flex gap-2 md:gap-4">
            <Link to="/Boite" className="relative">
              <button className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all relative">
                    <FontAwesomeIcon icon={faBell} />
                {notifCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-2 py-0.5">
                    {notifCount}
                      </span>
                    )}
                  </button>
            </Link>
                  <Link to={"/Ajout1"}>
              <button className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all">
                      <FontAwesomeIcon icon={faAdd} />
                    </button>
                  </Link>
            <button
              className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow hover:from-blue-500 hover:to-blue-800 transition-all"
              onClick={handleLogout}
            >
              Déconnexion
            </button>
                </div>
              </div>
        {/* Table responsive */}
        <div className="overflow-x-auto bg-white/80 rounded-2xl shadow-lg">
          <table className="min-w-full text-sm md:text-base">
                  <thead className="bg-blue-100 text-blue-700">
          <tr>
            <th className="p-3 text-center uppercase tracking-wider">Référence</th>
            <th className="p-3 text-center uppercase tracking-wider">Objet</th>
            <th className="p-3 text-center uppercase tracking-wider">Contenu</th>
            <th className="p-3 text-center uppercase tracking-wider">Date de réception</th>
            <th className="p-3 text-center uppercase tracking-wider">Date d'ajout</th>
            <th className="p-3 text-center uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
              {products.length > 0 ? (
                products.map((item) => (
                  <tr key={item._id} className="border-b hover:bg-blue-50 transition-all">
                    <td className="p-3 text-center align-middle">{item.reference}</td>
                    <td className="p-3 text-center align-middle">{item.objet}</td>
                    <td className="p-3 text-center align-middle">
                      {item.fichier && (item.fichier.originalname || item.fichier.filename) ? (
                        <a
                          href={`http://localhost:5000/files/${encodeURIComponent(item.fichier.filename)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="text-blue-500 underline hover:text-blue-700"
                        >
                          {item.fichier.originalname
                            ? item.fichier.originalname
                            : item.fichier.filename.split('-').slice(1).join('-')}
                        </a>
                      ) : (
                        <span className="text-gray-400">Non disponible</span>
                            )}
                          </td>
                    <td className="p-3 text-center align-middle">{item.dateDeReception}</td>
                    <td className="p-3 text-center align-middle">{item.dateDajout}</td>
                    <td className="p-3 text-center flex gap-2 items-center justify-center">
                      {/* Bouton Télécharger */}
                      {item.fichier && item.fichier.filename && (
                        <button
                          className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all"
                          title="Télécharger"
                          onClick={() => viewPdf(item._id, item.fichier.originalname || item.fichier.filename)}
                        >
                          <FontAwesomeIcon icon={faDownload} />
                        </button>
                      )}
                      {/* Bouton Affecter (existant) */}
                      <button
                        className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all"
                        onClick={() => {
                          setAffectProductId(item._id);
                          setShowAffectModal(true);
                        }}
                        title="Affecter"
                      >
                        <FontAwesomeIcon icon={faShareSquare} />
                      </button>
                              <button
                        className="p-2 rounded-full bg-red-100 hover:bg-red-300 text-red-700 shadow"
                        title="Supprimer"
                        onClick={() => deleteProduct(item._id)}
                      >
                        <FontAwesomeIcon icon={faTrashAlt} />
                      </button>
                      <Link to={`/Edite1/${item._id}`} title="Modifier">
                        <button className="p-2 rounded-full bg-yellow-200 hover:bg-yellow-300 text-yellow-700 shadow">
                          <FontAwesomeIcon icon={faEdit} />
                              </button>
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                  <td colSpan="7" className="text-center py-8 text-gray-400">Aucun produit trouvé</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
      </main>
      {/* Modal d'affectation */}
      <Affecter
        open={showAffectModal}
        onClose={() => { setShowAffectModal(false); setAffectProductId(null); }}
        onAffect={handleAffect}
        departements={DEPARTEMENTS}
        loading={loadingAffect}
      />
    </div>
  );
};

export default Table2;

