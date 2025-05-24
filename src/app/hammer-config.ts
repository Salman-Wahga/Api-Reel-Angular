// src/app/hammer-config.ts
import { Injectable } from '@angular/core';
import * as Hammer from 'hammerjs';
import {
  HammerGestureConfig
} from '@angular/platform-browser';

@Injectable()
export class MyHammerConfig extends HammerGestureConfig {
  override overrides = {
    swipe: { direction: Hammer.DIRECTION_ALL }, // enable swipe in all directions
  };
}
