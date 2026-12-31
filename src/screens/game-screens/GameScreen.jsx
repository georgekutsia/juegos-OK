import { useContext, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ReadingSection, NinjaLetters, AddSubtractGameComponent, ButtonReturnComponent, ChooseStoryComponent,
  ChooseStoryComp, ElectionGamesComponent, MemoryGameComponent,
  MissingGameComponent, MultiplyDivideGameComponent, RedLight,
  RuntocolorGameComponent, SearchRoomGame, ShadowGamesComponent,
  SizeGameComponent, SlidingPuzzleGameComponent, SoundGameComponent,
  SpecialStoryGameComponent, StoriesBookComponent, StoryGameComponent,
  CombineTwoGameComponent, SubtractTwoGameComponent, AssignedGameComponent, ChainedTwoGameComponent, FarmAgitatedGameComponent, BalloonCountGameComponent, FootballCountGameComponent, DinoCountGameComponent, MathMotorcycleGameComponent,
} from '../../components';
import { gameRoutes, getMathGamePath, resolveGameRoute } from '../../data/gameRoutes';
import { mathOperationStepsSearch, normalizeMathOperationSteps } from '../../data/mathExpressionData';
import storyTree from '../../data/storyTreeData';
import { Context } from '../../shared/context';
import Error404 from '../error-screen/Error404';
import './gamesScreen.css';
import GameLoadingGate from '../../components/loaders/GameLoadingGate';

const components = {
  readingSection: ReadingSection,
  ninjaLetters: NinjaLetters,
  electionGame: ElectionGamesComponent,
  sizeGame: SizeGameComponent,
  animalSoundGame: SoundGameComponent,
  storyGame: StoriesBookComponent,
  friendStoryGame: ChooseStoryComponent,
  colorRun: RuntocolorGameComponent,
  searchroom: SearchRoomGame,
  drawShapes: RedLight,
  shadowGame: ShadowGamesComponent,
  missingGame: MissingGameComponent,
  interactiveMemory: MemoryGameComponent,
  interactiveSlidingPuzzle: SlidingPuzzleGameComponent,
  interactiveAddSubtract: AddSubtractGameComponent,
  interactiveCount: AddSubtractGameComponent,
  interactiveMultiplyDivide: MultiplyDivideGameComponent,
  okinaStory: SpecialStoryGameComponent,
  jifiStory: StoryGameComponent,
  schoolStory: ChooseStoryComp,
  combineTwo: CombineTwoGameComponent,
  subtractTwo: SubtractTwoGameComponent,
  assigned: AssignedGameComponent,
  chainedTwo: ChainedTwoGameComponent,
  farmAgitated: FarmAgitatedGameComponent,
  balloonCount: BalloonCountGameComponent,
  footballCount: FootballCountGameComponent,
  dinoCount: DinoCountGameComponent,
  mathMotorcycle: MathMotorcycleGameComponent,
};

function GameScreen() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { t } = useContext(Context);
  const screenRef = useRef(null);
  const route = resolveGameRoute(pathname);
  const operationSteps = normalizeMathOperationSteps(new URLSearchParams(search).get('pasos'));

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!document.querySelector('.ok-game-loader')) screenRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  if (!route) return <Error404 />;

  const GameComponent = components[route.game];
  const category = `/${pathname.split('/')[1]}`;
  const returnToScreen = () => navigate(route.parent || (route.interactive ? '/puzzles?view=interactive' : category));

  return (
    <div ref={screenRef} tabIndex={-1} className="screens-box setting-screen game-screen game-screen--playing" aria-label={t(route.game in gameRoutes ? route.game : 'storyGame')}>
      <GameLoadingGate key={pathname} screenRef={screenRef} onReturn={returnToScreen}>
        {route.game === 'drawShapes' && (
          <div className="buttons-position-absolute redlight-return">
            <ButtonReturnComponent returnToScreen={returnToScreen} />
          </div>
        )}
        <GameComponent
          key={route.game === 'interactiveAddSubtract' && !route.mode ? pathname : `${pathname}${search}`}
          returnToScreen={returnToScreen}
          initialMode={route.mode}
          initialLevel={route.level}
          gameGroup={route.game === 'interactiveCount' ? 'count' : 'addSubtract'}
          initialOperationSteps={operationSteps}
          onSelectLevel={(mode, level, steps = 1) => navigate(`${getMathGamePath(mode, level)}${mathOperationStepsSearch(steps)}`)}
          onReturnToMenu={() => navigate(route.game === 'interactiveCount' ? gameRoutes.interactiveCount.path : gameRoutes.interactiveAddSubtract.path)}
          {...(route.game === 'schoolStory' ? { data: storyTree } : {})}
        />
      </GameLoadingGate>
    </div>
  );
}

export default GameScreen;
