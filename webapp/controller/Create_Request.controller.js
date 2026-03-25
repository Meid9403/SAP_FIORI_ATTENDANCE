sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
],
function (Controller, JSONModel, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("attendence.controller.Create_Request", {
        onInit: function () {
            // Initialize create model
            var oCreateModel = new JSONModel({
                requestType: "",
                // Leave fields
                leaveType: "",
                leaveFromDate: "",
                leaveToDate: "",
                leaveReason: "",
                // Overtime fields
                otDate: "",
                otFromTime: "",
                otToTime: "",
                otReason: "",
                // Shift fields
                shiftDate: "",
                shiftOld: "",
                shiftPartner: "",
                shiftReason: "",
                // Common
                reasonList: [
                    { key: "1", text: "Personal" },
                    { key: "2", text: "Family" },
                    { key: "3", text: "Medical" },
                    { key: "4", text: "Other" }
                ],
                approvers: [
                    { approverName: "Supervisor", position: "Team Lead", status: "PENDING" },
                    { approverName: "Manager", position: "Manager", status: "PENDING" },
                    { approverName: "HR", position: "HR Staff", status: "PENDING" }
                ],
                shiftPartnerList: []
            });

            this.getView().setModel(oCreateModel, "createModel");
        },

        /**
         * Handle Request Type change
         */
        onRequestTypeChange: function (oEvent) {
            var sType = oEvent.getParameter("selectedItem").getKey();
            var oModel = this.getView().getModel("createModel");
            oModel.setProperty("/requestType", sType);

            // Reset form when changing type
            oModel.setProperty("/leaveType", "");
            oModel.setProperty("/leaveFromDate", "");
            oModel.setProperty("/leaveToDate", "");
            oModel.setProperty("/leaveReason", "");
            oModel.setProperty("/otDate", "");
            oModel.setProperty("/otReason", "");
            oModel.setProperty("/shiftDate", "");
            oModel.setProperty("/shiftOld", "");
            oModel.setProperty("/shiftPartner", "");
            oModel.setProperty("/shiftReason", "");
        },

        /**
         * Handle Shift Old change - load partner list
         */
        onShiftOldChange: function (oEvent) {
            var sShift = oEvent.getParameter("selectedItem").getKey();
            var oModel = this.getView().getModel("createModel");
            
            // Mock data - thực tế cần lấy từ OData
            var aPartners = [
                { key: "EMP001", text: "Hồ Văn A" },
                { key: "EMP002", text: "Trần Thị B" },
                { key: "EMP003", text: "Lê Văn C" }
            ];

            oModel.setProperty("/shiftPartnerList", aPartners);
        },

        /**
         * Validate form data
         */
        _validateForm: function () {
            var oModel = this.getView().getModel("createModel");
            var sType = oModel.getProperty("/requestType");

            if (!sType) {
                MessageBox.error("Vui lòng chọn loại yêu cầu");
                return false;
            }

            switch (sType) {
                case "LEAVE":
                    return this._validateLeaveForm();
                case "OVERTIME":
                    return this._validateOvertimeForm();
                case "SHIFT":
                    return this._validateShiftForm();
                default:
                    return false;
            }
        },

        /**
         * Validate leave form
         */
        _validateLeaveForm: function () {
            var oModel = this.getView().getModel("createModel");
            var sLeaveType = oModel.getProperty("/leaveType");
            var sFromDate = oModel.getProperty("/leaveFromDate");
            var sToDate = oModel.getProperty("/leaveToDate");
            var sReason = oModel.getProperty("/leaveReason");

            if (!sLeaveType) {
                MessageBox.error("Vui lòng chọn loại nghỉ phép");
                return false;
            }
            if (!sFromDate) {
                MessageBox.error("Vui lòng chọn ngày bắt đầu");
                return false;
            }
            if (!sToDate) {
                MessageBox.error("Vui lòng chọn ngày kết thúc");
                return false;
            }
            if (!sReason) {
                MessageBox.error("Vui lòng nhập lí do");
                return false;
            }

            // Check date logic
            if (sFromDate > sToDate) {
                MessageBox.error("Ngày bắt đầu phải trước ngày kết thúc");
                return false;
            }

            return true;
        },

        /**
         * Validate overtime form
         */
        _validateOvertimeForm: function () {
            var oModel = this.getView().getModel("createModel");
            var sDate = oModel.getProperty("/otDate");
            var sFromTime = oModel.getProperty("/otFromTime");
            var sToTime = oModel.getProperty("/otToTime");
            var sReason = oModel.getProperty("/otReason");

            if (!sDate) {
                MessageBox.error("Vui lòng chọn ngày tăng ca");
                return false;
            }
            if (!sFromTime) {
                MessageBox.error("Vui lòng chọn giờ bắt đầu");
                return false;
            }
            if (!sToTime) {
                MessageBox.error("Vui lòng chọn giờ kết thúc");
                return false;
            }
            if (!sReason) {
                MessageBox.error("Vui lòng nhập lí do");
                return false;
            }

            if (sFromTime >= sToTime) {
                MessageBox.error("Giờ bắt đầu phải trước giờ kết thúc");
                return false;
            }

            return true;
        },

        /**
         * Validate shift form
         */
        _validateShiftForm: function () {
            var oModel = this.getView().getModel("createModel");
            var sDate = oModel.getProperty("/shiftDate");
            var sShiftOld = oModel.getProperty("/shiftOld");
            var sPartner = oModel.getProperty("/shiftPartner");
            var sReason = oModel.getProperty("/shiftReason");

            if (!sDate) {
                MessageBox.error("Vui lòng chọn ngày ca");
                return false;
            }
            if (!sShiftOld) {
                MessageBox.error("Vui lòng chọn ca cũ");
                return false;
            }
            if (!sPartner) {
                MessageBox.error("Vui lòng chọn người đổi ca");
                return false;
            }
            if (!sReason) {
                MessageBox.error("Vui lòng nhập lí do");
                return false;
            }

            return true;
        },

        /**
         * Handle Submit button
         */
        onSubmit: function () {
            if (!this._validateForm()) {
                return;
            }

            var oModel = this.getView().getModel("createModel");
            var sType = oModel.getProperty("/requestType");
            
            // Add API call to submit data
            MessageBox.success("Tạo yêu cầu " + this._getTypeName(sType) + " thành công!");
            
            // Navigate back
            setTimeout(function () {
                this.onNavBack();
            }.bind(this), 1000);
        },

        /**
         * Get request type name
         */
        _getTypeName: function (sType) {
            switch (sType) {
                case "LEAVE":
                    return "Nghỉ phép";
                case "OVERTIME":
                    return "Tăng ca";
                case "SHIFT":
                    return "Đổi ca";
                default:
                    return "yêu cầu";
            }
        },

        /**
         * Handle Cancel button
         */
        onCancel: function () {
            MessageBox.confirm("Bạn có chắc muốn hủy bỏ?", {
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        this.onNavBack();
                    }
                }.bind(this)
            });
        },

        /**
         * Navigate back to My_Request
         */
        onNavBack: function () {
            this.getOwnerComponent().getRouter().navTo("myRequest");
        }
    });
});
