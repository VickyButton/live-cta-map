import type { GlobalCoordinates2D, GlobalMap, GlobalMapOptions, MarkerOptions } from '../types/globalMap.types';
import { invariant } from '../utils/invariant';
import { Feature, Map, View } from 'ol';
import { Point } from 'ol/geom';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import { useGeographic } from 'ol/proj';
import { TileJSON, Vector, XYZ } from 'ol/source';
import CircleStyle from 'ol/style/Circle';
import Fill from 'ol/style/Fill';
import Icon from 'ol/style/Icon';
import Stroke from 'ol/style/Stroke';
import Style from 'ol/style/Style';

export class GlobalMapOL implements GlobalMap {
  private _map?: Map;
  private _markerLayer?: VectorLayer;
  private _mapTilesDefaultLayer?: TileLayer;
  private _mapTilesSatelliteLayer?: TileLayer;

  private get map() {
    invariant(this._map !== undefined, 'Map is not defined.');

    return this._map;
  }

  private get view() {
    return this.map.getView();
  }

  private get markerLayer() {
    invariant(this._markerLayer !== undefined, 'Marker layer is not defined.');

    return this._markerLayer;
  }

  private get mapTilesDefaultLayer() {
    invariant(this._mapTilesDefaultLayer !== undefined, 'Map tiles default layer is not defined.');

    return this._mapTilesDefaultLayer;
  }

  private get mapTilesSatelliteLayer() {
    invariant(this._mapTilesSatelliteLayer !== undefined, 'Map tiles satellite layer is not defined.');

    return this._mapTilesSatelliteLayer;
  }

  public get zoom() {
    const value = this.view.getZoom();

    invariant(value !== undefined, 'Zoom value is not defined.');

    return value;
  }

  public load(containerId: string, options: GlobalMapOptions) {
    // Allows GPS coordinates to be used.
    useGeographic();

    // Define map layers.
    this._mapTilesDefaultLayer = this.createMapTilesDefaultLayer(options.mapTilesDefaultApiUrl);
    this._mapTilesSatelliteLayer = this.createMapTilesSatelliteLayer(options.mapTilesSatelliteApiUrl);
    this._markerLayer = this.createMarkerLayer();

    // Define map view.
    const view = new View({
      center: [0, 0],
      zoom: 1,
      minZoom: options.minZoom,
      maxZoom: options.maxZoom,
    });

    // Initialize map and mount to container.
    this._map = new Map({
      target: containerId,
      layers: [this.mapTilesDefaultLayer, this.mapTilesSatelliteLayer, this.markerLayer],
      view,
      controls: [],
    });
  }

  private createMapTilesDefaultLayer(url: string) {
    const source = new XYZ({
      url,
    });

    return new TileLayer({
      source,
    });
  }

  private createMapTilesSatelliteLayer(url: string) {
    const source = new TileJSON({
      url,
      tileSize: 256,
      crossOrigin: 'anonymous',
    });

    return new TileLayer({
      source,
      visible: false,
    });
  }

  private createMarkerLayer() {
    const source = new Vector();

    return new VectorLayer({
      source,
    });
  }

  public setCenter({ latitude, longitude }: GlobalCoordinates2D) {
    this.view.setCenter([latitude, longitude]);
  }

  public setZoom(value: number) {
    this.view.setZoom(value);
  }

  public showDefaultMapTilesLayer() {
    this.mapTilesDefaultLayer.setVisible(true);
  }

  public hideDefaultMapTilesLayer() {
    this.mapTilesDefaultLayer.setVisible(false);
  }

  public showSatelliteMapTilesLayer() {
    this.mapTilesSatelliteLayer.setVisible(true);
  }

  public hideSatelliteMapTilesLayer() {
    this.mapTilesSatelliteLayer.setVisible(false);
  }

  public addMarker(id: string, coordinates: GlobalCoordinates2D, options?: MarkerOptions) {
    // Create feature for marker.
    const markerFeature = this.createMarkerFeature(coordinates, {
      iconSrc: options?.iconSrc,
      fillColor: options?.fillColor,
      strokeColor: options?.strokeColor,
      radius: options?.radius,
    });

    // Give feature a unique ID.
    markerFeature.setId(id);

    // Retrieve vector source where feature will be added.
    const source = this.markerLayer.getSource();

    // Assert that vector source is defined.
    invariant(source !== null, 'Marker layer vector source is not defined.');

    // Add feature to vector source.
    source.addFeature(markerFeature);
  }

  private createMarkerFeature(coordinates: GlobalCoordinates2D, options?: MarkerOptions) {
    const styles: Style[] = [];

    // Create and add circle style, if fill color or stroke color is provided.
    if (options?.fillColor || options?.strokeColor) {
      const style = this.createCircleStyle(options?.radius ?? 4, {
        fillColor: options?.fillColor,
        strokeColor: options?.strokeColor,
      });

      styles.push(style);
    }

    // Create and add icon style, if icon src is provided.
    if (options?.iconSrc) {
      const style = this.createIconStyle(options?.iconSrc);

      styles.push(style);
    }

    // Create feature.
    const geometry = new Point([coordinates.longitude, coordinates.latitude]);
    const feature = new Feature({
      geometry,
    });

    // Add styles to feature.
    feature.setStyle(styles);

    return feature;
  }

  private createCircleStyle(radius: number, options?: {
    fillColor?: string;
    strokeColor?: string;
  }) {
    const image = new CircleStyle({
      radius,
    });

    if (options?.fillColor) {
      image.setFill(this.createFill(options.fillColor));
    }

    if (options?.strokeColor) {
      image.setStroke(this.createStroke(options.strokeColor));
    }

    return new Style({
      image,
    });
  }

  private createFill(color: string) {
    return new Fill({
      color,
    });
  }

  private createStroke(color: string) {
    return new Stroke({
      color,
    });
  }

  private createIconStyle(src?: string) {
    return new Style({
      image: this.createIcon(src),
    });
  }

  private createIcon(src?: string) {
    return new Icon({
      src,
      scale: 0.5,
    });
  }

  public removeMarker(id: string) {
    // Retrieve vector source.
    const source = this.markerLayer.getSource();

    // Assert that source is defined.
    invariant(source !== null, 'Marker layer vector source is not defined.');

    // Retrieve marker feature.
    const feature = source.getFeatureById(id);

    // Add features to vector source.
    source.removeFeature(feature);
  }

  public updateMarkerCoordinates(id: string, coordinates: GlobalCoordinates2D) {
    // Retrieve vector source.
    const source = this.markerLayer.getSource();

    // Assert that source is defined.
    invariant(source !== null, 'Marker layer vector source is not defined.');

    // Retrieve marker feature.
    const feature = source.getFeatureById(id);

    // Update feature geometry coordinates.
    feature.getGeometry().setCoordinates([coordinates.latitude, coordinates.longitude]);
  }
}
