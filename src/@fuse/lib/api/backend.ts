// exports.getAllFacturesWithDetails = async (req, res) => {
//     try {
//       const factures = await Facture.find()
//         .populate('userId', 'nom prenom email adresse telephone') // Populate user fields
//         .populate('prestataireId', 'nom prenom email adresse telephone') // Populate provider fields
//         .populate('serviceId', 'name description price images') // Populate service fields
//         .populate('reservationId', 'status scheduledAt') // Populate reservation fields
//         .sort({ dateCreation: -1 });
      
//       res.status(200).json(factures);
//     } catch (error) {
//       res.status(500).json({ error: error.message });
//     }
//   };
//   router.get('/factures-with-details', isAuthenticated, isAdmin, adminController.getAllFacturesWithDetails);