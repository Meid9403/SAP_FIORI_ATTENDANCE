sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/core/UIComponent"
    ],
    function(BaseController, UIComponent) {
      "use strict";
  
      return BaseController.extend("attendence.controller.App", {
        onInit: function() {
          // Initialize router
          var oComponent = UIComponent.getRouterFor(this);
          if (oComponent) {
            oComponent.attachRouteMatched(this._onRouteMatched, this);
          }
        },
        
        _onRouteMatched: function (oEvent) {
          console.log("Route matched: " + oEvent.getParameter("name"));
        }
      });
    }
  );
  