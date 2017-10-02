define([
    "backbone",
    "marionette"
], function(Backbone, Marionette) {
    'use strict';

    var screenConfig = {
      id: 'bedBoard-full',
      context: 'patient',
      contentRegionLayout: 'gridOne',
      appletHeader: 'navigation',
      applets: [{
        id: 'census',
	title: 'Bed Board',
	region: 'center',
	fullScreen: true,
	viewType: 'expanded'
      }],
      patientRequired: false
    };

    return screenConfig;
});
