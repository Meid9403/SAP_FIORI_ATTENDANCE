sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {
    "use strict";

    return Controller.extend("attendancesystem.controller.MyRequest", {
        onInit: function () {
            // Mock Data (tạo nhiều hơn 10 row để test phân trang)
            var aMockData = [
                { No: "1", RequestType: "Non standard working time", TimeRequest: "01/03/2026 - 31/03/2026", PartialDayTop: "Coming Time : 7:15 AM", PartialDayBottom: "Leaving Time : 4:00 PM", Recurrence: "--", Duration: "22.0", Reason: "Làm việc theo khách Hàn dự án AGS POOL", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Confirmed", StatusState: "Information" },
                { No: "2", RequestType: "Working cut side the office/onsite", TimeRequest: "02/03/2026", PartialDayTop: "All Day", PartialDayBottom: "", Recurrence: "--", Duration: "1.0", Reason: "Nghỉ lễ theo khách Hàn", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "3", RequestType: "Paid leave", TimeRequest: "05/02/2026", PartialDayTop: "All Day", PartialDayBottom: "", Recurrence: "--", Duration: "1.0", Reason: "Em bận việc cá nhân nên xin nghỉ phép", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "4", RequestType: "Non standard working time", TimeRequest: "01/02/2026 - 28/02/2026", PartialDayTop: "Coming Time : 7:15 AM", PartialDayBottom: "Leaving Time : 4:00 PM", Recurrence: "--", Duration: "15.0", Reason: "Làm việc theo khách Hàn dự án AGS POOL", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "5", RequestType: "Early leave", TimeRequest: "06/01/2026", PartialDayTop: "Leaving Time : 3:00 PM", PartialDayBottom: "", Recurrence: "--", Duration: "1.0", Reason: "tham dự event EBS HN", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "6", RequestType: "Non standard working time", TimeRequest: "01/01/2026 - 31/01/2026", PartialDayTop: "Coming Time : 7:15 AM", PartialDayBottom: "Leaving Time : 4:00 PM", Recurrence: "--", Duration: "21.0", Reason: "Làm việc theo khách Hàn dự án AGS POOL", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "7", RequestType: "Paid leave", TimeRequest: "15/01/2026", PartialDayTop: "All Day", PartialDayBottom: "", Recurrence: "--", Duration: "1.0", Reason: "Nghỉ phép thường niên", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "8", RequestType: "Early leave", TimeRequest: "20/01/2026", PartialDayTop: "Leaving Time : 2:00 PM", PartialDayBottom: "", Recurrence: "--", Duration: "0.5", Reason: "Khám sức khỏe", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "9", RequestType: "Non standard working time", TimeRequest: "10/01/2026 - 12/01/2026", PartialDayTop: "Coming Time : 9:00 AM", PartialDayBottom: "Leaving Time : 6:00 PM", Recurrence: "--", Duration: "3.0", Reason: "Hỗ trợ khách hàng khác múi giờ", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "10", RequestType: "Paid leave", TimeRequest: "25/03/2026", PartialDayTop: "All Day", PartialDayBottom: "", Recurrence: "--", Duration: "1.0", Reason: "Việc gia đình", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Rejected", StatusState: "Error" },
                { No: "11", RequestType: "Early leave", TimeRequest: "26/03/2026", PartialDayTop: "Leaving Time : 4:00 PM", PartialDayBottom: "", Recurrence: "--", Duration: "0.5", Reason: "Đón con sớm", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Confirmed", StatusState: "Information" },
                { No: "12", RequestType: "Working cut side the office/onsite", TimeRequest: "27/03/2026", PartialDayTop: "All Day", PartialDayBottom: "", Recurrence: "--", Duration: "1.0", Reason: "Đi công tác nội tỉnh", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" },
                { No: "13", RequestType: "Paid leave", TimeRequest: "28/03/2026", PartialDayTop: "All Day", PartialDayBottom: "", Recurrence: "--", Duration: "1.0", Reason: "Nghỉ cá nhân", Approver: "HaiTT11", DelegateTo: "VoMC", StatusText: "Approved", StatusState: "Success" }
            ];

            // Thiết lập giá trị mặc định cho Model
            var oViewModel = new JSONModel({
                allItems: aMockData,
                visibleData: [],
                pageSize: 10,
                currentPage: 1,
                currentPageInput: "1",
                totalPages: 1,
                totalItems: aMockData.length,
                startIdx: 1,
                endIdx: 1,
                prevEnabled: false,
                nextEnabled: false
            });

            this.getView().setModel(oViewModel, "viewModel");
            this._updatePagination();
        },

        _updatePagination: function () {
            var oModel = this.getView().getModel("viewModel");
            var aAllItems = oModel.getProperty("/allItems");
            var iPageSize = parseInt(oModel.getProperty("/pageSize"), 10);
            var iCurrentPage = parseInt(oModel.getProperty("/currentPage"), 10);
            var iTotalItems = aAllItems.length;

            // Tính số trang tổng cộng
            var iTotalPages = Math.ceil(iTotalItems / iPageSize);
            if (iTotalPages === 0) iTotalPages = 1;

            // Nếu người dùng nhập số trang lớn hơn tổng số trang thì lấy trang cuối
            if (iCurrentPage > iTotalPages) {
                iCurrentPage = iTotalPages;
            } else if (iCurrentPage < 1) {
                iCurrentPage = 1;
            }

            // Slice data cho trang hiện tại
            var iStartIndex = (iCurrentPage - 1) * iPageSize;
            var iEndIndex = iStartIndex + iPageSize;
            var aVisibleData = aAllItems.slice(iStartIndex, iEndIndex);

            // Cập nhật lên model
            oModel.setProperty("/visibleData", aVisibleData);
            oModel.setProperty("/currentPage", iCurrentPage);
            oModel.setProperty("/currentPageInput", iCurrentPage.toString());
            oModel.setProperty("/totalPages", iTotalPages);
            oModel.setProperty("/startIdx", iTotalItems === 0 ? 0 : iStartIndex + 1);
            oModel.setProperty("/endIdx", Math.min(iEndIndex, iTotalItems));
            
            // Xử lý bật/tắt nút Prev/Next
            oModel.setProperty("/prevEnabled", iCurrentPage > 1);
            oModel.setProperty("/nextEnabled", iCurrentPage < iTotalPages);
        },

        onPageSizeChange: function (oEvent) {
            var oModel = this.getView().getModel("viewModel");
            var iNewSize = oEvent.getParameter("selectedItem").getKey();
            oModel.setProperty("/pageSize", iNewSize);
            oModel.setProperty("/currentPage", 1); // Reset về trang 1
            this._updatePagination();
        },

        onNextPage: function () {
            var oModel = this.getView().getModel("viewModel");
            var iCurrentPage = oModel.getProperty("/currentPage");
            oModel.setProperty("/currentPage", iCurrentPage + 1);
            this._updatePagination();
        },

        onPrevPage: function () {
            var oModel = this.getView().getModel("viewModel");
            var iCurrentPage = oModel.getProperty("/currentPage");
            oModel.setProperty("/currentPage", iCurrentPage - 1);
            this._updatePagination();
        },

        onPageChange: function (oEvent) {
            var oModel = this.getView().getModel("viewModel");
            var sValue = oEvent.getParameter("value");
            var iNewPage = parseInt(sValue, 10);
            
            if (!isNaN(iNewPage)) {
                 oModel.setProperty("/currentPage", iNewPage);
            }
            this._updatePagination();
        },

        onSearch: function () {
            // Mock search function
            MessageToast.show("Đã áp dụng Search (trong thực tế sẽ filter allItems)");
        },

        onClear: function () {
            // Mock clear function
            MessageToast.show("Test thử tính năng Clear");
        }
    });
});
