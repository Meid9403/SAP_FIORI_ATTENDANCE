/*global QUnit*/

sap.ui.define([
	"attendancesystem/controller/MyRequest.controller"
], function (Controller) {
	"use strict";

	QUnit.module("MyRequest Controller");

	QUnit.test("I should test the MyRequest controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
