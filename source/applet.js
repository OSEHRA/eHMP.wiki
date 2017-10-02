define([
  'main/ADK',
  'underscore',
  'handlebars',
  'hbs!app/applets/census/templates/bedboard'
], function (ADK, _, Handlebars, BedBoardTemplate) {

  viewParseModel = {};
  viewParseModel.parse = function(response) {
    response.name += ': ' + response.census;
    return response;
  };

  var fetchOptions = {};
  fetchOptions.resourceTitle = 'bedboard-summary';
  fetchOptions.viewModel = viewParseModel;
  
  var bedboardFetchOptions = {};
  bedboardFetchOptions.resourceTitle = 'bedboard-detail';

  var AppletGistView = ADK.AppletViews.PillsGistView.extend({
    initialize: function(options) {
        var self = this;
        this._super = ADK.AppletViews.PillsGistView.prototype;
        this.appletOptions = {};
        this.appletOptions.collection = ADK.ResourceService.fetchCollection(fetchOptions);
        this._super.initialize.apply(this, arguments);
     }
  });

  var FullScreenView = Backbone.Marionette.LayoutView.extend({
    initialize: function(options) {
      this.appletOptions = {};
      this.appletOptions.collection = ADK.ResourceService.fetchCollection(bedboardFetchOptions);
      this.bindEntityEvents(this.appletOptions.collection, this.collectionEvents);
    },
    template: BedBoardTemplate,
    regions: {
      bedboardViewRegion: '#wards'
    },
    collectionEvents: {
      'fetch:success': function(collection, resp) {
        var self = this;
        self.$el.css('height', '100%');
        self.$el.css('width', '100%');
        self.$el.css('overflow-y', 'scroll');
        $wards = self.$el.find(self.regions.bedboardViewRegion);
        Object.keys(collection.at(0).attributes).forEach(function(wardName) {
          var beds = collection.at(0).attributes[wardName];
          let html = '<div class="main col-md-4"><h2 class="sub-header">';
          html     = html + wardName + '</h2><div class="table-responsive">';
          html     = html + '<table class="table table-striped"><thead><tr><td>Bed</td>';
          html     = html + '<td>Patient</td><td>Gender</td><td>Admission Date</td>';
          html     = html + '</tr></thead><tbody>';

          Object.keys(beds).forEach(function(bedName) {
           var bedData = beds[bedName];
           var u = '^';
           var patientName = bedData.split(u)[0];
           var patientSex  = bedData.split(u)[1];
           var admissionDate = bedData.split(u)[2];
           var oos = +bedData.split(u)[4];
           html = html + '<tr><td>' + bedName;
           if (oos) {
             var oosReason = bedData.split(u)[5] + ": " + bedData.split(u)[6];
             html = html + ' <span class="glyphicon glyphicon-exclamation-sign"';
             html = html + ' aria-hidden="true" title="' + oosReason + '"></span>';
           }
           html = html + '</td><td>';
           if (patientName) {
             html = html + patientName;
           }
           html = html + '</td><td>';
           if (patientSex) {
             html = html + patientSex;
           }
           html = html + '</td><td>';
           if (admissionDate) {
             html = html + admissionDate.replace(/@.*/, '');
           }
           html = html + '</td></tr>';
         });

         html = html + '</tbody></table></div></div>';

         $wards.append(html);
	});
      }
    }
  });

  var applet = {};
  applet.id = "census";
  
  applet.viewTypes = new Array();
  
  var gistView = {};
  gistView.type = 'gist';
  gistView.view = AppletGistView;
  gistView.chromeEnabled = true;
  applet.viewTypes.push(gistView);
  
  var expandedView = {};
  expandedView.type = 'expanded'
  expandedView.chromeEnabled = true;
  expandedView.view = FullScreenView;
  applet.viewTypes.push(expandedView);

  applet.defaultViewType = 'gist';
  return applet;
});
