sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat",
    "sap/m/MessageBox"
],
function (Controller, JSONModel, DateFormat, MessageBox) {
    "use strict";

    return Controller.extend("attendence.controller.My_Request", {
        onInit: function () {
            // Check user authentication before loading data
            this._checkUserAuthentication();
        },

        /**
         * Check if user is authenticated
         */
        _checkUserAuthentication: function () {
            var that = this;
            
            try {
                // Try to get current user from SAP system
                var oUser = null;
                if (typeof sap !== 'undefined' && sap.ushell && sap.ushell.Container) {
                    oUser = sap.ushell.Container.getUser();
                }
                
                // If user not available in FLP, use default or from localstorage
                if (!oUser) {
                    // In non-FLP environment (local testing), use a default user
                    var sUserId = localStorage.getItem("userId") || "DEFAULT_USER";
                    var sUserName = localStorage.getItem("userName") || "Default User";
                    
                    console.log("Using local test user - ID:", sUserId, "Name:", sUserName);
                    
                    this._initializeViewModel(sUserId, sUserName);
                    return;
                }
                
                var sUserId = oUser.getId();
                var sUserName = oUser.getFullName() || sUserId;
                
                console.log("Authenticated User ID:", sUserId);
                console.log("User Name:", sUserName);
                
                this._initializeViewModel(sUserId, sUserName);
                
            } catch (oError) {
                console.error("Error during authentication:", oError);
                // Continue with default user
                this._initializeViewModel("DEFAULT_USER", "Default User");
            }
        },

        /**
         * Initialize View Model with user information
         */
        _initializeViewModel: function (sUserId, sUserName) {
            // Initialize view model for pagination and UI state with user info
            var oViewModel = new JSONModel({
                items: [],
                totalCount: 0,
                currentPage: 1,
                pageSize: 10,
                totalPages: 0,
                hasPrevious: false,
                hasNext: false,
                startRecord: 0,
                endRecord: 0,
                rowNumber: 0,
                allItems: [],
                isLoading: false,
                currentUserId: sUserId,
                currentUserName: sUserName
            });
            
            this.getView().setModel(oViewModel, "view");
            
            // Load leave request data after authentication
            this._loadLeaveRequests();
        },

        /**
         * Load leave request data from OData service
         */
        _loadLeaveRequests: function () {
            var that = this;
            var oViewModel = this.getView().getModel("view");
            var oModel = this.getOwnerComponent().getModel("My_Request_Model");
            
            if (!oModel) {
                console.error("OData model not available");
                MessageBox.error("OData model is not available");
                return;
            }
            
            oViewModel.setProperty("/isLoading", true);

            oModel.read("/LeaveRequestSet", {
                success: function (oData) {
                    console.log("Raw oData Response:", oData);
                    console.log("oData keys:", Object.keys(oData));
                    
                    // SAP OData v2 returns data in .results or .d object
                    var aLeaveRequests = oData.results || oData.d?.results || [];
                    
                    console.log("Processed aLeaveRequests:", aLeaveRequests);
                    console.log("Leave Request Data Loaded, count:", aLeaveRequests.length);
                    if (aLeaveRequests.length > 0) {
                        console.log("Sample item:", aLeaveRequests[0]);
                    }
                    
                    oViewModel.setProperty("/allItems", aLeaveRequests);
                    oViewModel.setProperty("/totalCount", aLeaveRequests.length);
                    oViewModel.setProperty("/isLoading", false);
                    
                    // Calculate pagination
                    that._updatePagination();
                },
                error: function (oError) {
                    console.error("Error loading leave requests:", oError);
                    oViewModel.setProperty("/isLoading", false);
                    MessageBox.error("Unable to load leave request data. Please try again.");
                }
            });
        },

        /**
         * Update pagination and display current page items
         */
        _updatePagination: function () {
            var oViewModel = this.getView().getModel("view");
            var aAllItems = oViewModel.getProperty("/allItems") || [];
            var iPageSize = oViewModel.getProperty("/pageSize");
            var iCurrentPage = oViewModel.getProperty("/currentPage");
            
            var iTotalPages = Math.ceil(aAllItems.length / iPageSize);
            var iStartIndex = (iCurrentPage - 1) * iPageSize;
            var iEndIndex = Math.min(iCurrentPage * iPageSize, aAllItems.length);
            
            // Get items for current page with proper mapping
            var aPageItems = [];
            for (var i = iStartIndex; i < iEndIndex; i++) {
                var oItem = aAllItems[i];
                var oPageItem = {
                    request_id: oItem.request_id,
                    subty: oItem.subty,
                    atext: oItem.atext,
                    begda: oItem.begda,
                    endda: oItem.endda,
                    stdaz: oItem.stdaz,
                    abwtg: oItem.abwtg,
                    ApproverName: oItem.ApproverName,
                    SupervisorName: oItem.SupervisorName,
                    ManualNote: oItem.ManualNote,
                    StatusText: oItem.StatusText,
                    StatusState: oItem.StatusState,
                    rowNumber: i + 1
                };
                aPageItems.push(oPageItem);
            }
            
            // Update view model
            oViewModel.setProperty("/items", aPageItems);
            oViewModel.setProperty("/totalPages", Math.max(1, iTotalPages));
            oViewModel.setProperty("/hasPrevious", iCurrentPage > 1);
            oViewModel.setProperty("/hasNext", iCurrentPage < iTotalPages);
            oViewModel.setProperty("/startRecord", aAllItems.length > 0 ? iStartIndex + 1 : 0);
            oViewModel.setProperty("/endRecord", iEndIndex);
        },

        /**
         * Format date range for display
         */
        formatDateRange: function (begda, endda) {
            if (!begda || !endda) return "";
            
            var sStart = this._formatDate(begda);
            var sEnd = this._formatDate(endda);
            
            return sStart + " - " + sEnd;
        },

        /**
         * Convert date to DD/MM/YYYY format
         */
        _formatDate: function (sDate) {
            if (!sDate) return "";
            
            var sDateStr = String(sDate).trim();
            
            // Nếu định dạng YYYYMMDD (8 ký tự số)
            if (sDateStr.length === 8 && /^\d{8}$/.test(sDateStr)) {
                var sYear = sDateStr.substring(0, 4);
                var sMonth = sDateStr.substring(4, 6);
                var sDay = sDateStr.substring(6, 8);
                return sDay + "/" + sMonth + "/" + sYear;
            }
            
            // Nếu định dạng YYYY-MM-DD
            if (sDateStr.includes("-")) {
                var aParts = sDateStr.split("-");
                if (aParts.length === 3) {
                    return aParts[2] + "/" + aParts[1] + "/" + aParts[0];
                }
            }
            
            // Nếu Date object
            if (sDate instanceof Date) {
                var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({ pattern: "dd/MM/yyyy" });
                return oDateFormat.format(sDate);
            }
            
            return sDate;
        },

        /**
         * Format duration display
         */
        formatDuration: function (stdaz, abwtg) {
            if (!abwtg) return "";
            return abwtg + " day(s)";
        },

        /**
         * Format status state for color coding
         */
        formatStatusState: function (sStatusState) {
            switch (sStatusState) {
                case "Success":
                case "Approved":
                    return "Success";
                case "Error":
                case "Rejected":
                    return "Error";
                case "Warning":
                case "Pending":
                    return "Warning";
                default:
                    return "None";
            }
        },

        /**
         * Handle pagination: Next page
         */
        onNextPage: function () {
            var oViewModel = this.getView().getModel("view");
            var iCurrentPage = oViewModel.getProperty("/currentPage");
            var iTotalPages = oViewModel.getProperty("/totalPages");
            
            if (iCurrentPage < iTotalPages) {
                oViewModel.setProperty("/currentPage", iCurrentPage + 1);
                this._updatePagination();
            }
        },

        /**
         * Handle pagination: Previous page
         */
        onPreviousPage: function () {
            var oViewModel = this.getView().getModel("view");
            var iCurrentPage = oViewModel.getProperty("/currentPage");
            
            if (iCurrentPage > 1) {
                oViewModel.setProperty("/currentPage", iCurrentPage - 1);
                this._updatePagination();
            }
        },

        /**
         * Handle page size change
         */
        onPageSizeChange: function (oEvent) {
            var oViewModel = this.getView().getModel("view");
            var iNewPageSize = parseInt(oEvent.getParameter("selectedItem").getKey());
            
            oViewModel.setProperty("/pageSize", iNewPageSize);
            oViewModel.setProperty("/currentPage", 1);
            this._updatePagination();
        },

        /**
         * Handle Create Leave Request button
         */
        onCreateLeaveRequest: function () {
            this.getOwnerComponent().getRouter().navTo("createRequest");
        },

        /**
         * Handle Request Type button press - show detail dialog
         */
        onRequestTypePress: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext("view");
            var oData = oContext.getObject();
            
            var sDetailText = 
                "===== REQUEST DETAILS =====\n\n" +
                "Request Type: " + (oData.atext || "N/A") + "\n" +
                "Status: " + (oData.StatusText || "N/A") + "\n\n" +
                "===== DATES =====\n" +
                "From: " + this._formatDate(oData.begda) + "\n" +
                "To: " + this._formatDate(oData.endda) + "\n" +
                "Duration: " + (oData.abwtg || "0") + " day(s)\n" +
                "Period Step: " + (oData.stdaz || "N/A") + "\n\n" +
                "===== APPROVAL CHAIN =====\n" +
                "Supervisor: " + (oData.SupervisorName || "Not Assigned") + "\n" +
                "Approver: " + (oData.ApproverName || "Pending") + "\n\n" +
                "===== NOTE =====\n" +
                (oData.ManualNote || "No note");
            
            MessageBox.information(sDetailText, {
                title: "Leave Request Details"
            });
        }
    });
});
