sap.ui.define([
    "sap/ui/core/message/Message",
    "sap/ui/core/message/MessageType",
    "sap/ui/core/Messaging"
], function (Message, MessageType, Messaging) {
    "use strict";

    return {
        /**
         * Table toolbar action "Calculate Difference" (requires a selected row):
         * reads the selected sales order and shows the difference between
         * gross and net amount as a message.
         */
        onCalculateDifference: function () {
            var oComponent = this.getOwnerComponent();
            var oModel = oComponent.getModel();
            var oBundle = oComponent.getModel("i18n").getResourceBundle();
            var aSelectedContexts = this.extensionAPI.getSelectedContexts();
            var sBindingPath = aSelectedContexts[0].getPath();

            // For training purposes the data is read with a GET request,
            // although the context already holds it.
            var fnFunction = function () {
                return new Promise(function (fnResolve, fnReject) {
                    oModel.read(sBindingPath, {
                        success: function (oData) {
                            var sDifference = (oData.GrossAmount - oData.NetAmount).toFixed(2);
                            Messaging.addMessages(new Message({
                                message: oBundle.getText("calculateDifferenceMessage", [sDifference, oData.CurrencyCode]),
                                persistent: true,
                                type: MessageType.Success
                            }));
                            fnResolve();
                        },
                        error: function (oError) {
                            fnReject(oError);
                        }
                    });
                });
            };

            this.extensionAPI.securedExecution(fnFunction);
        }
    };
});
