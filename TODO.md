# Xstore Master Repair Plan

- [ ] Audit repo layers for naming/import/export and route matching mismatches
- [x] Fix dual-DB usage in `backend/src/controllers/productController.js` for `getNearbyProducts` (leverage `findNearbyWithFallback`)
- [ ] Ensure frontend API payload shapes remain unchanged (`{ items: [...] }`)
- [ ] Re-run build/lint (if applicable) and validate runtime endpoints
- [x] Remove hardcoded API base URLs in frontend slices by using shared `frontend/src/utils/api.js` axios instance



