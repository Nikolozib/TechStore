import { Component } from '@angular/core';
import { Header } from '../header/header';
import { Main } from '../main/main';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [Header, Main, Footer],
  templateUrl: './home-page.html',
  styleUrls: ['./home-page.css'],
})
export class HomePage {}
