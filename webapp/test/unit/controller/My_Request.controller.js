/*global QUnit*/

sap.ui.define([
	"attendence/controller/My_Request.controller"
], function (Controller) {
	"use strict";

	QUnit.module("My_Request Controller");

	QUnit.test("I should test the My_Request controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
