export function SplashScreen() {
  return (
    <div className="app__container">
      <div className="splash-screen">
        <div className="splash-screen__card">
          <div className="splash-screen__preview">
            <img src="/defaultRocky.svg" alt="Rocky" />
          </div>
            <h1 className="splash-screen__title">Create your own Rocky!</h1>
            <p>Post your customized Rocky in your Instagram story and tag us @jargon.app to be featured!</p>
          <button
            className="splash-screen__button"
            onClick={() => window.location.href = '/'}
          >
            Create my Rocky
          </button>
        </div>
         <div className="splash-screen__footer">
              <img src="/rockyFriends.svg" alt="Rocky & friends" />
          </div>
      </div>
    </div>
  );
}
